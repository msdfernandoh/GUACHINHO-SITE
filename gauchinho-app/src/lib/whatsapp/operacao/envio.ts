import "server-only";
import { z } from "zod";
import { getInstancia, tokenDaInstancia } from "@/lib/whatsapp/cloud-api/conexoes";
import { getMetaAppConfig } from "@/lib/whatsapp/cloud-api/config";
import { enviarMensagem, graph } from "@/lib/whatsapp/cloud-api/client";
import { idSchema, prepararModelo, type ComponenteModelo } from "./regras";
import { type Contexto, type Conversa } from "./acesso";

const mensagemSchema = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("text"), texto: z.string().trim().min(1).max(4096) }),
  z.object({ tipo: z.literal("template"), template_id: idSchema, variaveis: z.record(z.string(), z.string().max(1024)).default({}) }),
  z.object({ tipo: z.enum(["image", "audio", "video", "document"]), media_id: z.string().regex(/^\d{5,40}$/), nome: z.string().max(120).optional(), legenda: z.string().max(1024).optional() }),
]);
export type MensagemInput = z.input<typeof mensagemSchema>;
export async function sincronizarModelos(ctx: Contexto, instanciaId: string) {
  const i = await getInstancia(ctx.empresa, instanciaId);
  if (!i.waba_id) throw new Error("Conecte a instância antes de sincronizar os modelos.");
  const app = await getMetaAppConfig(i.app_meta_id), token = tokenDaInstancia(i);
  let after = "", total = 0;
  do {
    const r: { data: { id: string; name: string; language: string; category: string; status: string; components: ComponenteModelo[] }[]; paging?: { cursors?: { after?: string }; next?: string } } = await graph(app,
      `${i.waba_id}/message_templates?fields=id,name,language,category,status,components&limit=100${after ? `&after=${encodeURIComponent(after)}` : ""}`, token);
    const rows = r.data.map(t => ({ empresa_id: ctx.empresa, waba_id: i.waba_id, meta_id: t.id, nome: t.name, idioma: t.language, categoria: t.category, status: t.status.toUpperCase(), componentes: t.components, sincronizado_em: new Date().toISOString() }));
    if (rows.length) {
      const { error } = await ctx.db.from("whatsapp_templates").upsert(rows, { onConflict: "empresa_id,waba_id,nome,idioma" });
      if (error) throw new Error("Não foi possível gravar os modelos sincronizados.");
    }
    total += rows.length;
    after = r.paging?.next ? r.paging.cursors?.after || "" : "";
    if (total > 2000) throw new Error("Muitos modelos. Sincronização requer revisão do catálogo.");
  } while (after);
  return total;
}
export async function modeloAtual(ctx: Pick<Contexto, "db" | "empresa">, instanciaId: string, templateId: string) {
  const i = await getInstancia(ctx.empresa, instanciaId);
  const r = await ctx.db.from("whatsapp_templates").select("id,nome,idioma,status,componentes,meta_id,waba_id").eq("empresa_id", ctx.empresa).eq("id", templateId).eq("waba_id", i.waba_id).maybeSingle();
  if (r.error || !r.data || r.data.status.toUpperCase() !== "APPROVED" || !r.data.meta_id) throw new Error("Modelo aprovado indisponível para esta instância.");
  const app = await getMetaAppConfig(i.app_meta_id), token = tokenDaInstancia(i);
  const atual = await graph<{ status: string; name: string; language: string; components: ComponenteModelo[] }>(app, `${r.data.meta_id}?fields=status,name,language,components`, token);
  if (atual.status !== "APPROVED" || atual.name !== r.data.nome || atual.language !== r.data.idioma) throw new Error("Modelo não está aprovado na Meta. Sincronize novamente.");
  return { i, app, token, modelo: { ...r.data, componentes: atual.components } };
}
type EnvioRegua = {
  destinatario: string;
  etapa: number;
  anexo?: Parameters<typeof prepararModelo>[3];
};

export async function enviarNaConversa(
  ctx: Pick<Contexto, "db" | "empresa" | "usuario">,
  conversa: Pick<Conversa, "id" | "instancia_id" | "numero">,
  idEnvio: string,
  entrada: unknown,
  inscricaoId?: string,
  regua?: EnvioRegua,
) {
  idSchema.parse(idEnvio);
  const b = mensagemSchema.parse(entrada);
  const i = await getInstancia(ctx.empresa, conversa.instancia_id), app = await getMetaAppConfig(i.app_meta_id), token = tokenDaInstancia(i);
  if (i.status !== "conectado" || !i.phone_number_id || !i.modelo?.ativo || i.modelo.modo === "meta_teste") {
    throw new Error("Instância indisponível para atendimento.");
  }
  let conteudo: string | null = null, templateNome: string | null = null;
  let payload: Record<string, unknown>;
  if (b.tipo === "template") {
    const atual = await modeloAtual(ctx, i.id, b.template_id);
    const mapa = Object.fromEntries(Object.keys(b.variaveis).map(k => [k, `literal:${b.variaveis[k]}`]));
    const components = prepararModelo(atual.modelo.componentes as ComponenteModelo[], mapa, {}, regua?.anexo);
    templateNome = atual.modelo.nome;
    conteudo = `Modelo: ${templateNome}`;
    payload = { to: conversa.numero, type: "template", template: { name: templateNome, language: { code: atual.modelo.idioma }, components } };
  } else if (b.tipo === "text") {
    conteudo = b.texto;
    payload = { to: conversa.numero, type: "text", text: { body: b.texto } };
  } else {
    conteudo = b.tipo === "audio" ? null : b.legenda || b.nome || null;
    // ID de upload pertence à instância. Mídia deve ter sido enviada pelo endpoint autenticado.
    if (!regua) {
      const comprovante = await ctx.db.from("whatsapp_midias").select("id").eq("empresa_id", ctx.empresa).eq("instancia_id", i.id).eq("conversa_id", conversa.id).eq("media_id", b.media_id).eq("criado_por_id", ctx.usuario).maybeSingle();
      if (comprovante.error || !comprovante.data) throw new Error("Mídia não enviada por este usuário nesta instância.");
    }
    payload = { to: conversa.numero, type: b.tipo, [b.tipo]: { id: b.media_id, ...(b.tipo === "document" && b.nome ? { filename: b.nome } : {}), ...(b.tipo !== "audio" && b.legenda ? { caption: b.legenda } : {}) } };
  }
  const parametros = { p_id: idEnvio, p_empresa: ctx.empresa, p_instancia: i.id, p_usuario: ctx.usuario, p_para: conversa.numero, p_tipo: b.tipo, p_conteudo: conteudo, p_template: templateNome };
  const reserva = regua
    ? await ctx.db.rpc("whatsapp_regua_reservar", { ...parametros, p_destinatario: regua.destinatario, p_etapa: regua.etapa })
    : await ctx.db.rpc("whatsapp_reservar_operacao", { ...parametros, p_inscricao: inscricaoId || null });
  if (reserva.error) throw new Error("Envio bloqueado: confira conversa aberta, resposta nas últimas 24h, descadastro, régua e limites da instância.");
  if (!reserva.data) throw new Error("Envio já processado. Confira o histórico antes de repetir.");
  try {
    const wamid = await enviarMensagem(app, i.phone_number_id, token, payload);
    // O status pode ter chegado pelo webhook antes da resposta HTTP.
    const anterior = await ctx.db.from("whatsapp_mensagens").select("id,status").eq("empresa_id", ctx.empresa).eq("instancia_id", i.id).eq("wa_message_id", wamid).maybeSingle();
    if (anterior.error) throw anterior.error;
    if (anterior.data && anterior.data.id !== idEnvio) {
      const salvo = await ctx.db.from("whatsapp_mensagens").update({ conteudo, template_nome: templateNome, tipo: b.tipo, payload }).eq("empresa_id", ctx.empresa).eq("id", anterior.data.id);
      if (salvo.error) throw salvo.error;
      const consolidado = await ctx.db.from("whatsapp_mensagens").update({ status: "reconciled" }).eq("empresa_id", ctx.empresa).eq("id", idEnvio);
      if (consolidado.error) throw consolidado.error;
    } else {
      const salvo = await ctx.db.from("whatsapp_mensagens").update({ wa_message_id: wamid, status: anterior.data?.status || "accepted", payload }).eq("empresa_id", ctx.empresa).eq("id", idEnvio);
      if (salvo.error) throw salvo.error;
    }
    return { id: idEnvio, wamid };
  } catch {
    await ctx.db.from("whatsapp_mensagens").update({ status: "unknown", erro: "Resultado incerto; confira a Meta antes de repetir." }).eq("empresa_id", ctx.empresa).eq("id", idEnvio);
    throw new Error("Resultado do envio incerto. Confira o histórico e a Meta; não repita automaticamente.");
  }
}
