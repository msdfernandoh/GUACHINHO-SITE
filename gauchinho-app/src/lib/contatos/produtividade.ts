import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { carregarResumoVendasMes } from "@/lib/erp/minhas-comissoes-vendas-server";
import type { PessoaComercial } from "@/lib/contatos/parceiros";
import { resumirComissoes, resumirLeads, type LeadProdutividade, type PrevisaoProdutividade } from "./produtividade-calculo";

const PAGINA = 1000;

async function todasAsPaginas<T>(buscar: (de: number, ate: number) => PromiseLike<{ data: unknown; error: unknown }>): Promise<T[]> {
  const linhas: T[] = [];
  for (let de = 0; ; de += PAGINA) {
    const { data, error } = await buscar(de, de + PAGINA - 1);
    if (error) throw new Error("Não foi possível carregar a produtividade.");
    const pagina = (data ?? []) as T[];
    linhas.push(...pagina);
    if (pagina.length < PAGINA) return linhas;
  }
}

/** Quem chama precisa ter validado master + empresa; `pessoa` vem de listarEquipeComercial. */
export async function carregarProdutividade(empresaId: string, pessoa: PessoaComercial, mes: string) {
  const db = createAdminClient({ noStore: true });
  const camposLead = "id,created_at,etapa_id,status,fechado";
  // Um login pode ter mais de um cadastro de participante na mesma empresa.
  const { data: cadastros, error: cadastrosError } = await db.from("participantes_comerciais").select("id").eq("empresa_id", empresaId).eq("usuario_id", pessoa.usuarioId);
  if (cadastrosError || !cadastros?.length) throw new Error("Não foi possível carregar a produtividade.");
  const ids = cadastros.map((c) => c.id as string);

  const [contatos, etapas, comoResponsavel, comoParticipante, previsoes, vendasMes] = await Promise.all([
    db.from("contatos_usuario").select("id", { count: "exact", head: true }).eq("empresa_id", empresaId).eq("usuario_id", pessoa.usuarioId),
    db.from("crm_funil_etapas").select("id,nome").eq("empresa_id", empresaId),
    todasAsPaginas<LeadProdutividade>((de, ate) => db.from("leads").select(camposLead).eq("empresa_id", empresaId).eq("srd_responsavel_id", pessoa.usuarioId).order("id").range(de, ate)),
    todasAsPaginas<LeadProdutividade>((de, ate) => db.from("leads").select(camposLead).eq("empresa_id", empresaId).in("participante_comercial_id", ids).order("id").range(de, ate)),
    todasAsPaginas<PrevisaoProdutividade & { id: string; nome_etapa: string | null; venda: unknown }>((de, ate) => db.from("comissao_previsoes_participantes").select("id,competencia,nome_etapa,valor_previsto,valor_pago,status,venda:vendas(cliente_nome,valor_credito)").eq("empresa_id", empresaId).in("participante_comercial_id", ids).neq("status", "cancelada").order("competencia", { ascending: false }).order("id").range(de, ate)),
    carregarResumoVendasMes(empresaId, ids, mes),
  ]);
  if (contatos.error || etapas.error) throw new Error("Não foi possível carregar a produtividade.");
  const comissoesDoMes = previsoes.filter((p) => p.competencia?.slice(0, 7) === mes).map((p) => {
    const venda = (Array.isArray(p.venda) ? p.venda[0] : p.venda) as { cliente_nome?: string | null; valor_credito?: number | string | null } | null;
    return { id: p.id, etapa: p.nome_etapa || "Comissão", cliente: venda?.cliente_nome ?? "—", credito: Number(venda?.valor_credito ?? 0), previsto: Number(p.valor_previsto ?? 0), pago: Number(p.valor_pago ?? 0) };
  });
  return {
    contatos: contatos.count ?? 0,
    leads: resumirLeads([...comoResponsavel, ...comoParticipante], mes, new Map((etapas.data ?? []).map((e) => [e.id as string, e.nome as string]))),
    vendasMes,
    comissoesMes: resumirComissoes(previsoes, mes),
    comissoesTotal: resumirComissoes(previsoes),
    comissoesDoMes,
  };
}
