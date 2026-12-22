import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { consolidarContatos, type ContactInput } from "@/lib/contatos/importacao";

const IMPORT_BATCH_SIZE = 500;

export type ParceiroContatos = { usuarioId: string; nome: string; participanteId: string; ativo: boolean };
export type PessoaComercial = ParceiroContatos & { perfil: "parceiro" | "srd" };

/** Parceiros de negócio (perfil "parceiro"); consultores internos ficam fora. */
export async function listarParceirosDaEmpresa(empresaId: string): Promise<ParceiroContatos[]> {
  return (await listarEquipeComercial(empresaId)).filter((pessoa) => pessoa.perfil === "parceiro");
}

/**
 * Consultores (perfil "srd") e parceiros (perfil "parceiro") da empresa:
 * participantes comerciais com login e vínculo em `empresa_usuarios`.
 * `ativo` exige participante, usuário e vínculo ativos.
 */
export async function listarEquipeComercial(empresaId: string): Promise<PessoaComercial[]> {
  const db = createAdminClient({ noStore: true });
  const { data: participantes, error } = await db
    .from("participantes_comerciais")
    .select("id,nome,nome_exibicao,usuario_id,status")
    .eq("empresa_id", empresaId)
    .not("usuario_id", "is", null);
  if (error) throw new Error("Não foi possível carregar a equipe comercial.");
  const usuarioIds = [...new Set((participantes ?? []).map((p) => p.usuario_id as string))];
  if (!usuarioIds.length) return [];
  const [{ data: usuarios, error: usuariosError }, { data: vinculos, error: vinculosError }] = await Promise.all([
    db.from("usuarios").select("id,perfil,ativo").in("id", usuarioIds),
    db.from("empresa_usuarios").select("usuario_id,ativo").eq("empresa_id", empresaId).in("usuario_id", usuarioIds),
  ]);
  if (usuariosError || vinculosError) throw new Error("Não foi possível carregar os parceiros.");
  const porId = new Map((usuarios ?? []).map((u) => [u.id as string, u]));
  const vinculados = new Map((vinculos ?? []).map((v) => [v.usuario_id as string, Boolean(v.ativo)]));
  const porUsuario = new Map<string, PessoaComercial>();
  for (const p of participantes ?? []) {
    const usuarioId = p.usuario_id as string;
    const usuario = porId.get(usuarioId);
    const perfil = usuario?.perfil;
    if ((perfil !== "parceiro" && perfil !== "srd") || !vinculados.has(usuarioId)) continue;
    const ativo = (p.status ?? "ATIVO").toUpperCase() === "ATIVO" && Boolean(usuario?.ativo) && vinculados.get(usuarioId) === true;
    const atual = porUsuario.get(usuarioId);
    if (!atual || (!atual.ativo && ativo)) {
      porUsuario.set(usuarioId, { usuarioId, nome: (p.nome_exibicao || p.nome || "Parceiro").trim(), participanteId: p.id, ativo, perfil });
    }
  }
  return [...porUsuario.values()].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

/** Indicador ativo do participante (somente leitura, sem reparos). */
export async function buscarIndicadorDoParticipante(empresaId: string, participanteId: string) {
  const db = createAdminClient({ noStore: true });
  const { data } = await db
    .from("programa_indicadores")
    .select("id")
    .eq("empresa_id", empresaId)
    .eq("participante_id", participanteId)
    .eq("ativo", true)
    .limit(1)
    .maybeSingle();
  return data?.id ? { id: data.id as string } : null;
}

/**
 * Grava contatos frios do próprio usuário autenticado (RLS de
 * `contatos_usuario`: dono = current_usuario_id + vínculo ativo na empresa).
 */
export async function salvarContatosDoUsuario(
  supabase: SupabaseClient,
  escopo: { empresaId: string; usuarioId: string },
  items: ContactInput[],
) {
  if (!Array.isArray(items)) return { ok: false as const, error: "Arquivo inválido." };
  const { contatos, duplicados } = consolidarContatos(items);
  if (!contatos.length) return { ok: false as const, error: "Nenhum telefone válido encontrado." };
  const rows = contatos.map((contato) => ({ ...contato, usuario_id: escopo.usuarioId, empresa_id: escopo.empresaId }));
  for (let start = 0; start < rows.length; start += IMPORT_BATCH_SIZE) {
    const { error } = await supabase
      .from("contatos_usuario")
      .upsert(rows.slice(start, start + IMPORT_BATCH_SIZE), { onConflict: "empresa_id,usuario_id,telefone_normalizado" });
    if (error) return { ok: false as const, error: error.message };
  }
  return { ok: true as const, count: rows.length, duplicatesIgnored: duplicados };
}
