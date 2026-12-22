import "server-only";

import { notFound } from "next/navigation";
import { ehMasterDaEmpresa } from "@/lib/auth/master-empresa";
import { getCurrentTenantContext } from "@/lib/tenant/context";

export type ParametrosVisao = Promise<{ visualizar?: string | string[] }> | undefined;

/**
 * Dono da tela do app. Sem `?visualizar`, é o próprio usuário da sessão.
 * Com `?visualizar=<participante>`, o master da empresa abre a tela daquela
 * pessoa em modo somente leitura: a sessão NÃO muda, então toda server action
 * continua agindo como o master, nunca como a pessoa visualizada.
 */
export async function resolverVisaoApp(searchParams?: ParametrosVisao) {
  const ctx = await getCurrentTenantContext();
  const visualizar = (await searchParams)?.visualizar;
  if (visualizar === undefined) {
    return { empresaAtiva: ctx.empresaAtiva, usuario: ctx.usuario ? { id: ctx.usuario.id } : null, visualizando: null };
  }
  if (!ctx.empresaAtiva || !ctx.usuario) return { empresaAtiva: null, usuario: null, visualizando: null };
  if (typeof visualizar !== "string" || !ehMasterDaEmpresa(ctx)) notFound();
  const { listarEquipeComercial } = await import("@/lib/contatos/parceiros");
  const pessoa = (await listarEquipeComercial(ctx.empresaAtiva.id)).find((p) => p.participanteId === visualizar && p.ativo);
  if (!pessoa) notFound();
  return {
    empresaAtiva: ctx.empresaAtiva,
    usuario: { id: pessoa.usuarioId },
    visualizando: { participanteId: pessoa.participanteId, nome: pessoa.nome },
  };
}

/** Mantém o modo visualizador ao navegar entre as telas espelhadas. */
export function hrefVisao(href: string, visualizando: { participanteId: string } | null) {
  if (!visualizando) return href;
  return `${href}${href.includes("?") ? "&" : "?"}visualizar=${encodeURIComponent(visualizando.participanteId)}`;
}
