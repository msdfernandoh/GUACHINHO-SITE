import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireErpRouteAccess } from "@/lib/erp/erp-acesso-server";
import { loadLeadAccessScope, leadVisibleForScope } from "@/lib/crm/lead-access";
import { idSchema, podeVerConversa, type ConversaAcesso, type LeadComercial } from "./regras";
export const CONVERSA_COLUNAS = "id,empresa_id,instancia_id,numero,nome,cliente_id,lead_id,responsavel_id,fila_id,status,ultima_recebida_em,ultima_mensagem_em,encerrada_em,revisao";
export type Conversa = ConversaAcesso & { id: string; numero: string; nome: string | null; cliente_id: string | null; lead_id: string | null; status: string; ultima_recebida_em: string | null; ultima_mensagem_em: string; encerrada_em: string | null; revisao: number };
export async function contextoOperacao() {
  const acesso = await requireErpRouteAccess("whatsapp");
  const db = createAdminClient();
  const empresa = acesso.empresaAtiva.id, usuario = acesso.usuario.id;
  const gestor = ["admin_empresa", "super_admin"].includes(acesso.vinculo.papel?.codigo || "") || acesso.permissoes.has("gerenciar_usuarios");
  const proprios = acesso.vinculo.leads_apenas_proprios ?? acesso.usuario.leads_apenas_proprios ?? false;
  const [i, f] = await Promise.all([
    db.from("whatsapp_instancia_usuarios").select("instancia_id").eq("empresa_id", empresa).eq("usuario_id", usuario),
    db.from("whatsapp_fila_usuarios").select("fila_id").eq("empresa_id", empresa).eq("usuario_id", usuario),
  ]);
  if (i.error || f.error) throw new Error("Atendimento indisponível. Confira a migração de integração.");
  const escopo = { empresa, usuario, gestor, proprios: Boolean(proprios), instancias: (i.data || []).map(x => String(x.instancia_id)), filas: (f.data || []).map(x => String(x.fila_id)) };
  const leads = await loadLeadAccessScope(usuario, acesso.usuario.perfil, Boolean(proprios));
  return { acesso, db, empresa, usuario, gestor, escopo, leads };
}
export type Contexto = Awaited<ReturnType<typeof contextoOperacao>>;
export function exigirGestor(ctx: Contexto) {
  if (!ctx.gestor || ctx.escopo.proprios) throw new Error("Somente a gestão pode configurar esta operação.");
}
export function exigirInstancia(ctx: Contexto, instancia: string) {
  idSchema.parse(instancia);
  if (!ctx.gestor && !ctx.escopo.instancias.includes(instancia)) throw new Error("Sem acesso à instância.");
}
export async function exigirConversa(ctx: Contexto, id: string) {
  idSchema.parse(id);
  const r = await ctx.db.from("whatsapp_conversas").select(CONVERSA_COLUNAS).eq("empresa_id", ctx.empresa).eq("id", id).maybeSingle();
  const conversa = r.data as Conversa | null;
  if (r.error || !conversa || !podeVerConversa(conversa, ctx.escopo)) throw new Error("Sem acesso à conversa.");
  if (conversa.lead_id) {
    const lead = await ctx.db.from("leads").select("srd_responsavel_id,evento_id").eq("empresa_id", ctx.empresa).eq("id", conversa.lead_id).maybeSingle();
    if (lead.error || !lead.data || !leadVisibleForScope(lead.data, ctx.leads)) throw new Error("Sem acesso ao lead desta conversa.");
  }
  return conversa;
}
export function leadPermitido(ctx: Contexto, lead: LeadComercial) {
  return lead.empresa_id === ctx.empresa && leadVisibleForScope(lead, ctx.leads);
}
export async function validarUsuario(ctx: Contexto, id: string, instancia?: string) {
  idSchema.parse(id);
  const u = await ctx.db.from("empresa_usuarios").select("usuario_id,usuario:usuarios!inner(ativo)").eq("empresa_id", ctx.empresa).eq("usuario_id", id).eq("ativo", true).eq("usuario.ativo", true).maybeSingle();
  if (u.error || !u.data) throw new Error("Usuário sem vínculo ativo nesta empresa.");
  if (instancia) {
    const i = await ctx.db.from("whatsapp_instancia_usuarios").select("usuario_id").eq("empresa_id", ctx.empresa).eq("instancia_id", instancia).eq("usuario_id", id).maybeSingle();
    if (i.error || !i.data) throw new Error("Inclua o responsável na equipe da instância antes de transferir.");
  }
}
