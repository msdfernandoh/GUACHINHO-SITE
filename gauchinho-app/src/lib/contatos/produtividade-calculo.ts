export type LeadProdutividade = { id: string; created_at: string | null; etapa_id: string | null; status: string | null; fechado: boolean | null };
export type PrevisaoProdutividade = { competencia: string | null; valor_previsto: number | string | null; valor_pago: number | string | null; status: string | null };

const centavos = (valor: number) => Math.round(valor * 100) / 100;
const mesCuiaba = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Cuiaba", year: "numeric", month: "2-digit" }).format(new Date(iso)).slice(0, 7);

export function resumirLeads(leads: LeadProdutividade[], mes: string, etapas: Map<string, string>) {
  const unicos = [...new Map(leads.map((lead) => [lead.id, lead])).values()];
  const porEtapa = new Map<string, number>();
  let fechados = 0;
  for (const lead of unicos) {
    if (lead.fechado) fechados += 1;
    const etapa = lead.fechado ? "Fechado" : (lead.etapa_id && etapas.get(lead.etapa_id)) || lead.status || "Novo";
    porEtapa.set(etapa, (porEtapa.get(etapa) ?? 0) + 1);
  }
  return {
    total: unicos.length,
    novosNoMes: unicos.filter((lead) => lead.created_at && mesCuiaba(lead.created_at) === mes).length,
    fechados,
    conversao: unicos.length ? Math.round((fechados / unicos.length) * 1000) / 10 : 0,
    porEtapa: [...porEtapa].map(([etapa, quantidade]) => ({ etapa, quantidade })).sort((a, b) => b.quantidade - a.quantidade || a.etapa.localeCompare(b.etapa, "pt-BR")),
  };
}

/** Mesma regra do extrato do app: tudo que não foi cancelado. */
export function resumirComissoes(previsoes: PrevisaoProdutividade[], mes?: string) {
  let previsto = 0, pago = 0, aReceber = 0;
  for (const item of previsoes) {
    if (item.status === "cancelada" || (mes && item.competencia?.slice(0, 7) !== mes)) continue;
    const valorPrevisto = Number(item.valor_previsto ?? 0) || 0;
    const valorPago = Number(item.valor_pago ?? 0) || 0;
    previsto += valorPrevisto;
    pago += valorPago;
    aReceber += Math.max(0, valorPrevisto - valorPago);
  }
  return { previsto: centavos(previsto), pago: centavos(pago), aReceber: centavos(aReceber) };
}

export const mesValido = (valor: string | undefined, padrao: string) => (valor && /^20\d{2}-(0[1-9]|1[0-2])$/.test(valor) ? valor : padrao);
