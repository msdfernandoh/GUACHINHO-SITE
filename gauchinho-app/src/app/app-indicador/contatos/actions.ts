"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireCurrentTenantContext } from "@/lib/tenant/context";
import { resolveIndicadorAppSession } from "@/lib/parceiros/indicador-app-session";
import { salvarContatosDoUsuario } from "@/lib/contatos/parceiros";
import type { ContactInput } from "@/lib/contatos/importacao";

/**
 * Parceiro importa contatos frios do próprio celular. Ficam em
 * `contatos_usuario` com usuario_id do parceiro (RLS: só ele grava/lê os
 * dele). Não viram lead aqui — só quando a equipe direciona ao funil.
 */
export async function importarContatosParceiroAction(items: ContactInput[]) {
  const { empresaAtiva, usuario } = await requireCurrentTenantContext();
  const { participante } = await resolveIndicadorAppSession(empresaAtiva.id, usuario.id);
  if (!participante) return { ok: false as const, error: "Seu acesso ao programa não está ativo." };
  const resultado = await salvarContatosDoUsuario(await createClient(), { empresaId: empresaAtiva.id, usuarioId: usuario.id }, items);
  if (resultado.ok) revalidatePath("/app-indicador/contatos");
  return resultado;
}
