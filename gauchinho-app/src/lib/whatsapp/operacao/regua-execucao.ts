import "server-only";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { getInstancia } from "@/lib/whatsapp/cloud-api/conexoes";
import { getErpSistemaConfig } from "@/lib/erp/erp-modulos";
import { listTenantErpAccessIds } from "@/lib/erp/erp-acesso";
import { enviarNaConversa } from "./envio";
import { publicarMidiaMeta } from "./midia";
import { BUCKET_REGUA, gerarAnexoRegua, type DestinoRegua } from "./regua-anexos";
import { cabecalhoRegua, janelaAberta, podeResponderLivre, type Etapa, type Regua } from "./regras";
import { origemErpRegua } from "./regua-acesso";

type Banco = ReturnType<typeof createAdminClient>;
type ReguaAtiva = Regua & { ultimo_disparo_em: string | null; ativada_por_id: string | null };
type Destinatario = {
  id: string; referencia_id: string; chave: string; numero: string; etapa: number;
  status: string; ultimo_envio_em: string | null; mensagem_id: string | null;
};

async function atualizarDestinatario(db: Banco, regua: ReguaAtiva, d: Destinatario, campos: Record<string, unknown>) {
  const { data, error } = await db.from("whatsapp_regua_destinatarios").update(campos)
    .eq("empresa_id", regua.empresa_id).eq("regua_id", regua.id).eq("id", d.id)
    .eq("status", d.status).eq("etapa", d.etapa).select("id").maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

async function marcarServico(db: Banco, r: ReguaAtiva, alvo: DestinoRegua) {
  const usuario = r.ativada_por_id ?? r.criado_por_id;
  if (r.publico === "boletos") {
    const controle = await db.from("vendas_boletos_envios").update({
      status_boleto: "enviado", enviado_em: new Date().toISOString(), enviado_por_id: usuario, canal: "whatsapp",
    }).eq("empresa_id", r.empresa_id).eq("id", alvo.referencia_id).eq("status_boleto", "baixado");
    if (controle.error) throw controle.error;
    const [ano, mes] = String(alvo.campos.competencia).split("-");
    const historico = await db.from("cotas_boletos").update({
      status: "ENVIADO_WHATSAPP", enviado_em: new Date().toISOString(), enviado_por_id: usuario,
    }).eq("empresa_id", r.empresa_id).eq("cota_definitiva_id", alvo.campos.cota_id)
      .eq("competencia", mes + "/" + ano).eq("status", "BAIXADO");
    if (historico.error) throw historico.error;
  }
  if (r.publico === "extratos") {
    const autor = await db.from("usuarios").select("auth_user_id").eq("id", usuario).single();
    if (autor.error || !autor.data.auth_user_id) throw new Error("Autor do extrato indisponível.");
    const res = await db.from("extratos_clientes_envios").upsert({
      empresa_id: r.empresa_id, cliente_id: alvo.cliente_id, competencia: alvo.campos.competencia + "-01",
      criado_por: autor.data.auth_user_id,
    }, { onConflict: "empresa_id,cliente_id,competencia", ignoreDuplicates: true });
    if (res.error) throw res.error;
  }
}

async function processarDestinatario(db: Banco, r: ReguaAtiva, d: Destinatario, etapas: Etapa[]) {
  const publico = await db.rpc("whatsapp_regua_publico", {
    p_empresa: r.empresa_id, p_regua: r.id, p_referencia: d.referencia_id,
  });
  if (publico.error) throw publico.error;
  const alvo = (publico.data as DestinoRegua[]).find(p => p.chave === d.chave && p.numero === d.numero);
  if (!alvo) {
    await atualizarDestinatario(db, r, d, { status: "fora_publico", motivo: "Vínculo, telefone, competência ou autorização mudou." });
    return false;
  }
  const conversa = await db.from("whatsapp_conversas").select("id,status,ultima_recebida_em")
    .eq("empresa_id", r.empresa_id).eq("instancia_id", r.instancia_id).eq("numero", d.numero).maybeSingle();
  if (conversa.error) throw conversa.error;
  const ultima = conversa.data?.ultima_recebida_em;
  const respondeu = Boolean(ultima && d.ultimo_envio_em && Date.parse(ultima) >= Date.parse(d.ultimo_envio_em));
  const responder = respondeu && r.resposta_tipo && conversa.data && podeResponderLivre(conversa.data);
  if (respondeu && !responder) {
    await atualizarDestinatario(db, r, d, { status: "respondido" });
    return false;
  }
  const etapa = etapas.find(e => e.ordem === d.etapa);
  if (!responder && d.status === "aguarda_resposta") {
    const expirou = Date.now() - Date.parse(d.ultimo_envio_em || "") >= 86_400_000;
    await atualizarDestinatario(db, r, d, expirou ? { status: "concluido" } : {
      proximo_em: new Date(Date.now() + 300_000).toISOString(),
    });
    return false;
  }
  if (!responder && !etapa) throw new Error("Etapa da régua indisponível.");

  const id = randomUUID();
  const ordem = responder ? 0 : d.etapa;
  if (!await atualizarDestinatario(db, r, d, {
    status: "processando", iniciado_em: new Date().toISOString(), mensagem_id: id, etapa: ordem,
  })) return false;
  const processando = { ...d, status: "processando", etapa: ordem };
  let aceito = false;
  let iniciouEnvioEm: string | undefined;
  try {
    const instancia = await getInstancia(r.empresa_id, r.instancia_id);
    const ctx = { db, empresa: r.empresa_id, usuario: r.ativada_por_id ?? r.criado_por_id };
    const to = { id: conversa.data?.id || "", instancia_id: r.instancia_id, numero: d.numero };
    if (responder && r.resposta_tipo) {
      const arquivo = await db.storage.from(BUCKET_REGUA).download(r.empresa_id + "/" + r.id);
      if (arquivo.error || !arquivo.data) throw new Error("Arquivo da resposta indisponível.");
      const media = new File([arquivo.data], r.resposta_tipo === "video" ? "resposta.mp4" : "resposta", { type: arquivo.data.type });
      const mediaId = await publicarMidiaMeta(instancia, media);
      await enviarNaConversa(ctx, to, id, { tipo: r.resposta_tipo, media_id: mediaId, legenda: r.resposta_legenda || undefined },
        undefined, { destinatario: d.id, etapa: ordem });
      aceito = true;
      await atualizarDestinatario(db, r, processando, { status: "respondido" });
      return true;
    }

    const arquivo = await gerarAnexoRegua(db, r.empresa_id, r.publico, alvo);
    const tipo = cabecalhoRegua(r.publico);
    const anexo = arquivo && tipo ? { tipo, id: await publicarMidiaMeta(instancia, arquivo), nome: arquivo.name } : undefined;
    const valores: Record<string, string> = {
      nome: alvo.nome,
      primeiro_nome: alvo.nome.trim().split(/\s+/)[0],
      grupo: String(alvo.campos.grupo ?? ""),
      cota: String(alvo.campos.cota ?? ""),
      competencia: String(alvo.campos.competencia ?? "").replace(/^(\d{4})-(\d{2})$/, "$2/$1"),
      data: String(alvo.campos.data ?? "").split("-").reverse().join("/"),
      credito: alvo.campos.credito ? Number(alvo.campos.credito).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "",
    };
    const etapaAtual = etapa!;
    const variaveis = Object.fromEntries(Object.entries(etapaAtual.variaveis).map(([key, source]) => [
      key, source.startsWith("literal:") ? source.slice(8) : valores[source] || "",
    ]));
    iniciouEnvioEm = new Date().toISOString();
    await enviarNaConversa(ctx, to, id, { tipo: "template", template_id: etapaAtual.template_id, variaveis },
      undefined, { destinatario: d.id, etapa: ordem, anexo });
    aceito = true;
    await marcarServico(db, r, alvo);
    const proxima = etapas.find(e => e.ordem === ordem + 1);
    await atualizarDestinatario(db, r, processando, {
      status: proxima ? "pendente" : r.resposta_tipo ? "aguarda_resposta" : "concluido",
      ultimo_envio_em: iniciouEnvioEm,
      proximo_em: new Date(Date.now() + (proxima?.espera_horas ?? 0) * 3_600_000).toISOString(),
      etapa: proxima?.ordem ?? ordem,
    });
    return true;
  } catch (erro) {
    const registro = await db.from("whatsapp_mensagens").select("id")
      .eq("empresa_id", r.empresa_id).eq("id", id).maybeSingle();
    const incerto = aceito || Boolean(registro.data || registro.error);
    await atualizarDestinatario(db, r, processando, {
      status: incerto ? "incerto" : "falhou",
      motivo: aceito ? "Meta aceitou. Confira a atualização do controle no ERP."
        : incerto ? "Envio sem confirmação final. Confira o histórico."
        : erro instanceof Error ? erro.message.slice(0, 200) : "Falha na preparação do envio.",
    });
    return incerto;
  }
}

async function processarRegua(db: Banco, r: ReguaAtiva, limite: number) {
  const chave = "regua-inteligente:" + r.instancia_id;
  const dono = randomUUID();
  const lease = await db.rpc("whatsapp_obter_lease", { p_chave: chave, p_dono: dono, p_segundos: 240 });
  if (lease.error) throw lease.error;
  if (!lease.data) return false;
  try {
    const empresa = await db.from("empresas").select("configuracoes").eq("id", r.empresa_id).single();
    if (empresa.error) throw empresa.error;
    const config = getErpSistemaConfig(empresa.data.configuracoes);
    const modulos = listTenantErpAccessIds(config);
    if (!modulos.includes("whatsapp") || !modulos.includes(origemErpRegua[r.publico])) return false;
    const etapas = await db.from("whatsapp_regua_etapas").select("*").eq("empresa_id", r.empresa_id).eq("regua_id", r.id).order("ordem").returns<Etapa[]>();
    if (etapas.error) throw etapas.error;
    const captacao = await db.rpc("whatsapp_regua_captar", { p_empresa: r.empresa_id, p_regua: r.id });
    if (captacao.error) throw captacao.error;
    const orfaos = await db.from("whatsapp_regua_destinatarios").update({ status: "incerto", motivo: "Execução interrompida. Confira o histórico." })
      .eq("empresa_id", r.empresa_id).eq("regua_id", r.id).eq("status", "processando")
      .lt("iniciado_em", new Date(Date.now() - 240_000).toISOString());
    if (orfaos.error) throw orfaos.error;
    const fila = await db.rpc("whatsapp_regua_fila", { p_empresa: r.empresa_id, p_regua: r.id });
    if (fila.error) throw fila.error;
    for (const destino of (fila.data ?? []) as Destinatario[]) {
      if (Date.now() > limite || !janelaAberta(r)) break;
      if (await processarDestinatario(db, r, destino, etapas.data)) return true;
    }
    return false;
  } finally {
    await db.rpc("whatsapp_liberar_lease", { p_chave: chave, p_dono: dono });
  }
}

export async function executarReguas() {
  const db = createAdminClient();
  const reguas = await db.from("whatsapp_reguas_comerciais").select("*").eq("status", "ativa")
    .order("ultima_verificacao_em", { ascending: true, nullsFirst: true }).order("id").limit(20).returns<ReguaAtiva[]>();
  if (reguas.error) throw reguas.error;
  const limite = Date.now() + 45_000;
  let processadas = 0;
  let reservadas = 0;
  let falhas = 0;
  for (const regua of reguas.data) {
    if (Date.now() > limite) break;
    const marcado = await db.from("whatsapp_reguas_comerciais").update({ ultima_verificacao_em: new Date().toISOString() })
      .eq("empresa_id", regua.empresa_id).eq("id", regua.id).eq("status", "ativa");
    if (marcado.error) throw marcado.error;
    if (!janelaAberta(regua) || Date.now() - Date.parse(regua.ultimo_disparo_em || "") < regua.intervalo_segundos * 1000) continue;
    processadas++;
    try {
      if (await processarRegua(db, regua, limite)) reservadas++;
    } catch {
      falhas++;
    }
  }
  return { processadas, reservadas, falhas };
}
