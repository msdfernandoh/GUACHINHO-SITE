import "server-only";
import { leadVisibleForScope } from "@/lib/crm/lead-access";
import { CONVERSA_COLUNAS, exigirConversa, type Contexto, type Conversa } from "./acesso";
import { podeVerConversa } from "./regras";

export async function listarConversas(ctx: Contexto) {
  const amplo = ctx.gestor && !ctx.escopo.proprios;
  if (!amplo && !ctx.escopo.instancias.length) return [];
  let consulta = ctx.db.from("whatsapp_conversas").select(CONVERSA_COLUNAS)
    .eq("empresa_id", ctx.empresa);
  if (!amplo) {
    consulta = consulta.in("instancia_id", ctx.escopo.instancias);
    consulta = !ctx.escopo.proprios && ctx.escopo.filas.length
      ? consulta.or(`responsavel_id.eq.${ctx.usuario},and(responsavel_id.is.null,fila_id.in.(${ctx.escopo.filas.join(",")}))`)
      : consulta.eq("responsavel_id", ctx.usuario);
  }
  const { data, error } = await consulta.order("ultima_mensagem_em", { ascending: false })
    .order("id").limit(100).returns<Conversa[]>();
  if (error) throw new Error("Não foi possível listar as conversas.");
  const conversas = (data ?? []).filter(conversa => podeVerConversa(conversa, ctx.escopo));
  const ids = [...new Set(conversas.flatMap(c => c.lead_id ? [c.lead_id] : []))];
  if (!ids.length) return conversas;

  const leads = await ctx.db.from("leads").select("id,srd_responsavel_id,evento_id")
    .eq("empresa_id", ctx.empresa).in("id", ids);
  if (leads.error) throw new Error("Não foi possível conferir o acesso aos leads.");
  const permitidos = new Set((leads.data ?? []).filter(lead => leadVisibleForScope(lead, ctx.leads)).map(lead => lead.id));
  return conversas.filter(c => !c.lead_id || permitidos.has(c.lead_id));
}

export async function carregarConversa(ctx: Contexto, id: string) {
  const conversa = await exigirConversa(ctx, id);
  const [mensagens, notas, resumo] = await Promise.all([
    ctx.db.from("whatsapp_mensagens")
      .select("id,direcao,tipo,conteudo,template_nome,status,criada_em,payload")
      .eq("empresa_id", ctx.empresa).eq("instancia_id", conversa.instancia_id)
      .eq("contato_numero", conversa.numero).or("status.is.null,status.neq.reconciled")
      .order("criada_em", { ascending: false }).order("id", { ascending: false }).limit(100),
    ctx.db.from("whatsapp_notas_internas").select("id,conteudo,criada_em")
      .eq("empresa_id", ctx.empresa).eq("conversa_id", conversa.id)
      .order("criada_em", { ascending: false }).order("id", { ascending: false }).limit(50),
    ctx.db.from("whatsapp_resumos").select("conteudo,parcial,gerado_em")
      .eq("empresa_id", ctx.empresa).eq("conversa_id", conversa.id).maybeSingle(),
  ]);
  if (mensagens.error || notas.error || resumo.error) throw new Error("Não foi possível carregar o histórico desta conversa.");
  return { conversa, mensagens: (mensagens.data ?? []).reverse().map(({ payload, ...mensagem }) => ({
    ...mensagem, temAnexo: mensagem.direcao === "recebida" && typeof payload?.midia_id === "string",
  })), notas: notas.data ?? [], resumo: resumo.data };
}
