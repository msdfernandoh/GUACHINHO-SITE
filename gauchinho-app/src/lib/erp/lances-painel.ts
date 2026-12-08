import type { CotaLanceOperacionalDTO, LancesDashboardStats } from "@/app/erp/lances/actions";

export function cotaTemNumeroParaLance(numero: string | null) {
  return /^\d{1,4}$/.test(numero?.trim() ?? "") && Number(numero) > 0;
}

export function resumirCotasLances(
  cotas: Pick<CotaLanceOperacionalDTO, "statusCota" | "contemplada" | "situacaoOperacional">[],
): LancesDashboardStats {
  const stats = {
    totalCotas: cotas.length,
    comLanceAtivo: 0,
    semEstrategia: 0,
    vencendoTrintaDias: 0,
    vencidos: 0,
    contempladas: 0,
    canceladas: 0,
    outrosStatus: 0,
  };
  for (const cota of cotas) {
    if (cota.statusCota === "cancelada") stats.canceladas++;
    else if (cota.contemplada || cota.statusCota === "contemplada") stats.contempladas++;
    else if (cota.statusCota !== "ativa") stats.outrosStatus++;
    else if (cota.situacaoOperacional === "VENCIDO") stats.vencidos++;
    else if (cota.situacaoOperacional === "VENCENDO") stats.vencendoTrintaDias++;
    else if (cota.situacaoOperacional === "ATIVO" || cota.situacaoOperacional === "CONFIRMADO") stats.comLanceAtivo++;
    else stats.semEstrategia++;
  }
  return stats;
}
