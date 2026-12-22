"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireCurrentTenantContext } from "@/lib/tenant/context";
import { normalizarTelefoneContato as digits, type ContactInput } from "@/lib/contatos/importacao";
import { ehMasterDaEmpresa } from "@/lib/auth/master-empresa";
import { buscarIndicadorDoParticipante, listarEquipeComercial, listarParceirosDaEmpresa, salvarContatosDoUsuario } from "@/lib/contatos/parceiros";
import { digitsOnlyPhone } from "@/lib/utils/format";

export type { ContactInput };
const CONTACT_TAG_LIMIT = 20;

function tagKey(value: string) { return value.replace(/^#/, "").trim().replace(/\s+/g, " ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR"); }

function normalizeTags(tags: string[] = []) {
  const seen = new Set<string>();
  return tags.reduce<string[]>((normalized, tag) => {
    const value = tag.replace(/^#/, "").trim().replace(/\s+/g, " ").slice(0, 50);
    const key = tagKey(value);
    if (value && !seen.has(key) && normalized.length < CONTACT_TAG_LIMIT) {
      seen.add(key);
      normalized.push(value);
    }
    return normalized;
  }, []);
}

/**
 * Dono dos contatos listados: "meus" (padrão), "parceiros" (todos os parceiros
 * de negócio) ou o usuario_id de um parceiro. Só o master enxerga parceiros;
 * os demais perfis ficam sempre restritos aos próprios contatos (RLS).
 */
export type ContactOwnerFilter = string | undefined;

async function resolverEscopoLeitura(dono: ContactOwnerFilter) {
  const ctx = await requireCurrentTenantContext();
  const proprio = { ...ctx, db: await createClient(), usuarioIds: [ctx.usuario.id], dono: "meus" as string, donos: {} as Record<string, string> };
  if (!dono || dono === "meus" || !ehMasterDaEmpresa(ctx)) return proprio;
  const parceiros = await listarParceirosDaEmpresa(ctx.empresaAtiva.id);
  const donos = Object.fromEntries(parceiros.map((p) => [p.usuarioId, p.nome]));
  if (dono === "parceiros") return { ...ctx, db: createAdminClient({ noStore: true }), usuarioIds: parceiros.map((p) => p.usuarioId), dono, donos };
  if (!Object.hasOwn(donos, dono)) return proprio;
  return { ...ctx, db: createAdminClient({ noStore: true }), usuarioIds: [dono], dono, donos };
}

/** Escopo de escrita: o próprio contato, ou (só master) contato de um parceiro. */
async function resolverEscopoContato(id: string) {
  const ctx = await requireCurrentTenantContext();
  const db = await createClient();
  const { data: proprio } = await db.from("contatos_usuario").select("id,usuario_id").eq("id", id).eq("empresa_id", ctx.empresaAtiva.id).eq("usuario_id", ctx.usuario.id).maybeSingle();
  if (proprio) return { ...ctx, db, donoId: ctx.usuario.id, parceiro: null };
  if (!ehMasterDaEmpresa(ctx)) return null;
  const admin = createAdminClient({ noStore: true });
  const { data: alheio } = await admin.from("contatos_usuario").select("id,usuario_id").eq("id", id).eq("empresa_id", ctx.empresaAtiva.id).maybeSingle();
  if (!alheio) return null;
  const parceiro = (await listarParceirosDaEmpresa(ctx.empresaAtiva.id)).find((p) => p.usuarioId === alheio.usuario_id);
  if (!parceiro) return null;
  return { ...ctx, db: admin, donoId: parceiro.usuarioId, parceiro };
}

export async function saveContactsAction(items: ContactInput[]) {
  const { usuario, empresaAtiva } = await requireCurrentTenantContext();
  const result = await salvarContatosDoUsuario(await createClient(), { empresaId: empresaAtiva.id, usuarioId: usuario.id }, items);
  if (result.ok) revalidatePath("/admin/contatos");
  return result;
}

export async function updateContactAction(id: string, input: ContactInput) {
  const escopo = await resolverEscopoContato(id);
  if (!escopo) return { ok: false, error: "Contato não encontrado." };
  const { error } = await escopo.db.from("contatos_usuario").update({ nome: input.nome, telefone: input.telefone, email: input.email, empresa: input.empresa, profissao: input.profissao, observacoes: input.observacoes, tags: normalizeTags(input.tags), telefone_normalizado: digits(input.telefone), updated_at: new Date().toISOString() }).eq("id", id).eq("empresa_id", escopo.empresaAtiva.id).eq("usuario_id", escopo.donoId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/contatos"); return { ok: true };
}

export async function updateContactClassificationAction(
  id: string,
  field: "empresa" | "profissao",
  value: string,
) {
  if (field !== "empresa" && field !== "profissao") return { ok: false, error: "Campo inválido." };
  const escopo = await resolverEscopoContato(id);
  if (!escopo) return { ok: false, error: "Contato não encontrado." };
  const { error } = await escopo.db
    .from("contatos_usuario")
    .update({ [field]: value.trim().slice(0, 160) || null, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("empresa_id", escopo.empresaAtiva.id)
    .eq("usuario_id", escopo.donoId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/contatos");
  return { ok: true };
}

export async function updateContactTagsAction(id: string, tags: string[]) {
  const escopo = await resolverEscopoContato(id);
  if (!escopo) return { ok: false, error: "Contato não encontrado." };
  const { error } = await escopo.db
    .from("contatos_usuario")
    .update({ tags: normalizeTags(tags), updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("empresa_id", escopo.empresaAtiva.id)
    .eq("usuario_id", escopo.donoId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/contatos");
  return { ok: true, tags: normalizeTags(tags) };
}

export async function discardContactAction(id: string) {
  const escopo = await resolverEscopoContato(id);
  if (!escopo) return { ok: false, error: "Contato não encontrado." };
  const { error } = await escopo.db
    .from("contatos_usuario")
    .delete()
    .eq("id", id)
    .eq("empresa_id", escopo.empresaAtiva.id)
    .eq("usuario_id", escopo.donoId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/contatos");
  return { ok: true };
}

/**
 * Direciona um contato frio para o funil (vira lead só aqui). Se o contato foi
 * importado por um parceiro e o lead é NOVO, o lead nasce atribuído a ele
 * (participante comercial + indicação), e o parceiro passa a acompanhar etapa
 * e venda no app. Lead já existente no CRM nunca é reatribuído.
 */
export async function sendContactToLeadAction(id: string) {
  const escopo = await resolverEscopoContato(id);
  if (!escopo) return { ok: false, error: "Contato não encontrado." };
  const { usuario, empresaAtiva, parceiro } = escopo;
  const { data: contact, error } = await escopo.db.from("contatos_usuario").select("*").eq("id", id).eq("empresa_id", empresaAtiva.id).eq("usuario_id", escopo.donoId).single();
  if (error || !contact) return { ok: false, error: "Contato não encontrado." };
  const admin = createAdminClient();
  const origemDetalhe = parceiro ? `Contatos do parceiro ${parceiro.nome}` : "Meus contatos";
  const { data, error: rpcError } = await admin.rpc("rpc_upsert_lead_por_telefone", { p_payload: { empresa_id: empresaAtiva.id, nome: contact.nome, whatsapp: contact.telefone, email: contact.email, origem: "contatos", origem_detalhe: origemDetalhe, observacoes: [contact.empresa, contact.profissao, ...(contact.tags?.length ? [`Tags: ${contact.tags.join(", ")}`] : []), contact.observacoes, parceiro ? `Contato importado pelo parceiro ${parceiro.nome}.` : null].filter(Boolean).join(" — "), srd_responsavel_id: usuario.id, srd_responsavel_nome: usuario.nome, participante_comercial_id: null } });
  if (rpcError || !data?.ok) return { ok: false, error: rpcError?.message ?? data?.error ?? "Não foi possível criar o lead." };
  if (!parceiro) return { ok: true, leadId: data.lead_id, action: data.action };

  if (data.action !== "created") {
    return { ok: true, leadId: data.lead_id, action: data.action, atribuicao: "preservada" as const };
  }
  const { error: leadError } = await admin.from("leads").update({ participante_comercial_id: parceiro.participanteId }).eq("id", data.lead_id).eq("empresa_id", empresaAtiva.id);
  if (leadError) return { ok: false, error: "Lead criado, mas não foi possível atribuí-lo ao parceiro. Revise o lead antes de repetir." };
  const indicador = await buscarIndicadorDoParticipante(empresaAtiva.id, parceiro.participanteId);
  if (indicador) {
    const { data: existente } = await admin.from("programa_indicacoes").select("id").eq("empresa_id", empresaAtiva.id).eq("lead_id", data.lead_id).maybeSingle();
    if (!existente) {
      const { data: participante } = await admin.from("participantes_comerciais").select("whatsapp,telefone").eq("id", parceiro.participanteId).maybeSingle();
      const { error: indicacaoError } = await admin.from("programa_indicacoes").insert({
        empresa_id: empresaAtiva.id,
        indicador_id: indicador.id,
        indicador_nome_snapshot: parceiro.nome,
        indicador_telefone_snapshot: digitsOnlyPhone(participante?.whatsapp || participante?.telefone || ""),
        lead_id: data.lead_id,
        observacao_indicado: "Contato do celular do parceiro direcionado ao funil pela equipe.",
      });
      if (indicacaoError) return { ok: false, error: "Lead criado e atribuído ao parceiro, mas a indicação não foi registrada. Revise antes de repetir." };
    }
  }
  return { ok: true, leadId: data.lead_id, action: data.action, atribuicao: "parceiro" as const, parceiroNome: parceiro.nome };
}

export type ContactListFilters = {
  page?: number;
  empresa?: string;
  profissao?: string;
  tag?: string;
  dono?: string;
};

export async function listMyContacts(filters: ContactListFilters = {}) {
  const escopo = await resolverEscopoLeitura(filters.dono);
  const { empresaAtiva, db, usuarioIds } = escopo;
  const pageSize = 100;
  const requestedPage = filters.page ?? 1;
  let page = Number.isSafeInteger(requestedPage) && requestedPage > 0 &&
    requestedPage <= Math.floor(2147483647 / pageSize) ? requestedPage : 1;
  const options = filters.tag ? await listMyContactFilterOptions(filters.dono) : null;
  const variants = filters.tag
    ? (options && Object.hasOwn(options.tagVariants, tagKey(filters.tag))
        ? options.tagVariants[tagKey(filters.tag)] : [filters.tag])
    : null;
  const base = { page, pageSize, dono: escopo.dono, donos: escopo.donos, tag: options?.tags.find((tag) => tagKey(tag) === tagKey(filters.tag ?? "")) ?? filters.tag };
  if (!usuarioIds.length) return { ...base, contacts: [], total: 0 };

  function fetchPage(currentPage: number) {
    let query = db
      .from("contatos_usuario")
      .select("*", { count: "exact" })
      .eq("empresa_id", empresaAtiva.id)
      .in("usuario_id", usuarioIds);
    if (filters.empresa) query = query.eq("empresa", filters.empresa);
    if (filters.profissao) query = query.eq("profissao", filters.profissao);
    if (variants) query = query.overlaps("tags", variants);
    return query
      .order("nome")
      .order("id")
      .range((currentPage - 1) * pageSize, currentPage * pageSize - 1);
  }

  let result = await fetchPage(page);
  if (page > 1 && (result.error?.code === "PGRST103" || (!result.error && !result.data?.length))) {
    page = 1;
    result = await fetchPage(page);
  }
  if (result.error) throw new Error(result.error.message);
  return { ...base, page, contacts: result.data ?? [], total: result.count ?? 0 };
}

/** Opções do filtro "Contatos de" — só o master recebe a lista de parceiros. */
export async function listContactOwnerOptions() {
  const ctx = await requireCurrentTenantContext();
  if (!ehMasterDaEmpresa(ctx)) return { podeVerParceiros: false, parceiros: [], equipe: [] };
  const equipe = await listarEquipeComercial(ctx.empresaAtiva.id);
  return { podeVerParceiros: true, parceiros: equipe.filter((p) => p.perfil === "parceiro"), equipe };
}

export async function listMyContactFilterOptions(dono?: string) {
  const { empresaAtiva, db, usuarioIds } = await resolverEscopoLeitura(dono);
  const rows: Array<{ empresa: string | null; profissao: string | null; tags: string[] | null }> = [];
  const pageSize = 1000;

  for (let from = 0; usuarioIds.length; from += pageSize) {
    const { data, error } = await db
      .from("contatos_usuario")
      .select("empresa,profissao,tags")
      .eq("empresa_id", empresaAtiva.id)
      .in("usuario_id", usuarioIds)
      .order("id")
      .range(from, from + pageSize - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < pageSize) break;
  }

  const unique = (values: Array<string | null | undefined>) => [...new Set(values.map((value) => value?.trim()).filter(Boolean) as string[])].sort((first, second) => first.localeCompare(second, "pt-BR"));
  const groups = new Map<string, string[]>();
  for (const tag of rows.flatMap((row) => row.tags ?? [])) {
    const key = tagKey(tag);
    if (key) groups.set(key, [...(groups.get(key) ?? []), tag]);
  }
  const variantEntries: Array<[string, string[]]> = [];
  const tags: string[] = [];
  for (const [key, variants] of groups) {
    const canonical = key === "heranca inteligente" ? "Herança Inteligente" : key === "nao enviar" ? "Não Enviar" : variants[0].trim().replace(/\s+/g, " ");
    variantEntries.push([key, [...new Set(variants)]]);
    tags.push(canonical);
  }
  return {
    tagVariants: Object.fromEntries(variantEntries),
    empresas: unique(rows.map((row) => row.empresa)),
    profissoes: unique(rows.map((row) => row.profissao)),
    tags: tags.sort((a, b) => a.localeCompare(b, "pt-BR")),
  };
}
