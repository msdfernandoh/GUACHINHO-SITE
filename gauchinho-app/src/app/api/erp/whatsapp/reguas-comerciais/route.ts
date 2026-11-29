import { z } from "zod";
import { contextoOperacao, exigirGestor } from "@/lib/whatsapp/operacao/acesso";
import { modeloAtual } from "@/lib/whatsapp/operacao/envio";
import { cabecalhoRegua, idSchema, numeroSchema, prepararModelo, publicosRegua, reguaSchema, type PublicoRegua } from "@/lib/whatsapp/operacao/regras";
import { podeConfigurarPublico } from "@/lib/whatsapp/operacao/regua-acesso";
import { BUCKET_REGUA } from "@/lib/whatsapp/operacao/regua-anexos";

const filtros = z.object({ id: idSchema, status: z.enum(["ativa","pausada","arquivada"]) });
const autorizacao = z.object({
  finalidade: z.enum(["comercial", "servico", "descadastro"]),
  numeros: z.array(numeroSchema).min(1).max(500),
  confirmada: z.literal(true),
});

function resposta(erro: string, status: number) {
  return Response.json({ erro }, { status });
}

export async function GET(request: Request) {
  const ctx = await contextoOperacao();
  if (!ctx.gestor || ctx.escopo.proprios) return resposta("Acesso restrito à gestão.", 403);
  const id = idSchema.safeParse(new URL(request.url).searchParams.get("id"));
  if (!id.success) {
    const publicos = (Object.keys(publicosRegua) as PublicoRegua[]).filter(p => podeConfigurarPublico(ctx, p));
    if (!publicos.length) return Response.json({ reguas: [] });
    const { data, error } = await ctx.db.from("whatsapp_reguas_comerciais")
      .select("id,nome,publico,status,instancia_id,etapa_crm_id,criada_em")
      .eq("empresa_id", ctx.empresa).in("publico", publicos).order("criada_em", { ascending: false }).limit(100);
    return error ? resposta("Não foi possível carregar as réguas.", 503) : Response.json({ reguas: data ?? [] });
  }
  const regua = await ctx.db.from("whatsapp_reguas_comerciais").select("publico")
    .eq("empresa_id", ctx.empresa).eq("id", id.data).maybeSingle();
  if (regua.error || !regua.data || !podeConfigurarPublico(ctx, regua.data.publico)) return resposta("Régua indisponível.", 404);
  const [publico, fila] = await Promise.all([
    ctx.db.rpc("whatsapp_regua_publico", { p_empresa: ctx.empresa, p_regua: id.data }, { count: "exact" })
      .select("referencia_id,nome,numero,chave").order("referencia_id").limit(10),
    ctx.db.from("whatsapp_regua_destinatarios").select("id,numero,status,etapa,motivo,mensagem_id")
      .eq("empresa_id", ctx.empresa).eq("regua_id", id.data).order("proximo_em", { ascending: false }).limit(20),
  ]);
  if (publico.error || fila.error) return resposta("Não foi possível consultar a régua.", 503);
  return Response.json({ total: publico.count, amostra: publico.data, fila: fila.data });
}

export async function POST(request: Request) {
  const ctx = await contextoOperacao();
  try { exigirGestor(ctx); } catch { return resposta("Acesso restrito à gestão.", 403); }
  if (new URL(request.url).searchParams.get("acao") === "autorizacao") {
    const entrada = autorizacao.safeParse(await request.json().catch(() => null));
    if (!entrada.success) return resposta("Informe números válidos e confirme a operação.", 400);
    const { finalidade } = entrada.data;
    const linhas = [...new Set(entrada.data.numeros)].map(numero => ({ empresa_id: ctx.empresa, numero }));
    const { error } = finalidade === "descadastro"
      ? await ctx.db.from("whatsapp_descadastros").upsert(linhas, { onConflict: "empresa_id,numero", ignoreDuplicates: true })
      : await ctx.db.from("whatsapp_autorizacoes_regua").upsert(linhas.map(l => ({
        ...l, finalidade, registrado_por: ctx.usuario,
      })), { onConflict: "empresa_id,numero,finalidade", ignoreDuplicates: true });
    return error ? resposta("Não foi possível registrar os números.", 503) : Response.json({ total: linhas.length });
  }
  const multipart = request.headers.get("content-type")?.startsWith("multipart/form-data");
  const form = multipart ? await request.formData().catch(() => null) : null;
  let corpo: unknown;
  try {
    corpo = multipart ? JSON.parse(String(form?.get("config") ?? "null")) : await request.json();
  } catch {
    return resposta("Configuração inválida.", 400);
  }
  const entrada = reguaSchema.safeParse(corpo);
  if (!entrada.success) return resposta("Confira a configuração da régua.", 400);
  const config = entrada.data;
  if (!podeConfigurarPublico(ctx, config.publico)) return resposta("Sem acesso a essa origem no ERP.", 403);
  const arquivo = form?.get("arquivo");
  if (config.resposta_tipo && (!(arquivo instanceof File) || arquivo.size < 1 || arquivo.size > 4_000_000 ||
    !(config.resposta_tipo === "video" ? arquivo.type === "video/mp4" : ["image/png","image/jpeg"].includes(arquivo.type)))) {
    return resposta("Selecione uma imagem PNG/JPG ou um vídeo MP4 de até 4 MB.", 400);
  }

  try {
    const tipo = cabecalhoRegua(config.publico);
    for (const etapa of config.etapas) {
      const atual = await modeloAtual(ctx, config.instancia_id, etapa.template_id);
      if (config.resposta_tipo && !atual.i.modelo?.permite_atendimento) throw new Error("A instância não permite respostas de atendimento.");
      prepararModelo(atual.modelo.componentes, etapa.variaveis, {
        nome: "Cliente", primeiro_nome: "Cliente", grupo: "1234", cota: "0001",
        competencia: "11/2026", data: "29/11/2026", credito: "R$ 100.000",
      }, tipo ? { tipo, id: "12345" } : undefined);
    }
  } catch (erro) {
    return resposta(erro instanceof Error ? erro.message : "Não foi possível validar o modelo.", 422);
  }
  const { data, error } = await ctx.db.rpc("whatsapp_criar_rascunho_regua", {
    p_empresa: ctx.empresa, p_usuario: ctx.usuario, p_config: config,
  });
  if (error || !data) return resposta("Confira a instância, o consultor e os modelos.", 422);
  if (config.resposta_tipo && arquivo instanceof File) {
    const upload = await ctx.db.storage.from(BUCKET_REGUA).upload(ctx.empresa + "/" + data, arquivo, { contentType: arquivo.type });
    if (upload.error) {
      await ctx.db.from("whatsapp_reguas_comerciais").update({ status: "arquivada" })
        .eq("empresa_id", ctx.empresa).eq("id", data).eq("status", "rascunho");
      return resposta("Não foi possível salvar a mídia da resposta. Crie um novo rascunho.", 503);
    }
  }
  return Response.json({ id: data, status: "rascunho" }, { status: 201 });
}

export async function PATCH(request: Request) {
  const ctx = await contextoOperacao();
  try { exigirGestor(ctx); } catch { return resposta("Acesso restrito à gestão.", 403); }
  const entrada = filtros.safeParse(await request.json().catch(() => null));
  if (!entrada.success) return resposta("Situação inválida.", 400);
  const { id, status } = entrada.data;
  const atual = await ctx.db.from("whatsapp_reguas_comerciais")
    .select("status,publico,ativa_desde,resposta_tipo").eq("empresa_id", ctx.empresa).eq("id", id).maybeSingle();
  if (atual.error || !atual.data || !podeConfigurarPublico(ctx, atual.data.publico)) return resposta("Régua indisponível.", 404);
  const anterior = atual.data.status;
  const transicoes: Record<string, string[]> = { rascunho: ["ativa","arquivada"], ativa: ["pausada"], pausada: ["ativa","arquivada"] };
  if (!transicoes[anterior]?.includes(status)) return resposta("Atualize a página e confira a situação da régua.", 409);
  if (status === "ativa" && atual.data.resposta_tipo) {
    const arquivo = await ctx.db.storage.from(BUCKET_REGUA).exists(ctx.empresa + "/" + id);
    if (arquivo.error || !arquivo.data) return resposta("A mídia da resposta ainda não está disponível.", 422);
  }
  const { data, error } = await ctx.db.from("whatsapp_reguas_comerciais").update({
    status, ...(status === "ativa" ? { ativa_desde: atual.data.ativa_desde || new Date().toISOString(), ativada_por_id: ctx.usuario } : {}),
  }).eq("empresa_id", ctx.empresa).eq("id", id).eq("status", anterior).select("id").maybeSingle();
  return error || !data ? resposta("Não foi possível alterar a situação da régua.", 409) : Response.json({ status });
}
