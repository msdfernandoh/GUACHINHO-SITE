import type { CotaLanceOperacionalDTO, LancesDashboardStats } from "@/app/erp/lances/actions";
import { incluiLancePendente } from "@/lib/automacoes/robos/lances-pendentes.mjs";

type SituacaoCota = Pick<CotaLanceOperacionalDTO, "statusCota" | "contemplada" | "situacaoOperacional">;
type PendenciaCota = SituacaoCota & Pick<CotaLanceOperacionalDTO, "numeroCota" | "revisaoLance" | "motivosPendenciaLance">;

export function cotaTemNumeroParaLance(numero: string | null) {
  return /^\d{1,4}$/.test(numero?.trim() ?? "") && Number(numero) > 0;
}

export function statusCotaNoPainel(cota: SituacaoCota) {
  if (cota.statusCota === "cancelada") return "cancelada";
  return cota.contemplada ? "contemplada" : cota.statusCota;
}

export function lancePendenteNoPainel(cota: PendenciaCota) {
  return statusCotaNoPainel(cota) === "ativa" && incluiLancePendente(cota.motivosPendenciaLance, "PENDENTES");
}

export function lancePodeExecutar<T extends PendenciaCota>(cota: T): cota is T & { revisaoLance: string } {
  return Boolean(cota.revisaoLance) && cotaTemNumeroParaLance(cota.numeroCota) && lancePendenteNoPainel(cota);
}

function situacaoTemLanceAtivo(cota: SituacaoCota) {
  return cota.situacaoOperacional === "ATIVO" || cota.situacaoOperacional === "CONFIRMADO";
}

export function cotaNoFiltroLance(cota: PendenciaCota, filtro: string) {
  if (!filtro) return true;
  if (filtro === "A_EXECUTAR") return lancePodeExecutar(cota);
  if (statusCotaNoPainel(cota) !== "ativa") return false;
  if (filtro === "ATIVO") return situacaoTemLanceAtivo(cota);
  return cota.situacaoOperacional === filtro;
}

export function resumirCotasLances(
  cotas: SituacaoCota[],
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
    const status = statusCotaNoPainel(cota);
    if (status === "cancelada") stats.canceladas++;
    else if (status === "contemplada") stats.contempladas++;
    else if (status !== "ativa") stats.outrosStatus++;
    else if (cota.situacaoOperacional === "VENCIDO") stats.vencidos++;
    else if (cota.situacaoOperacional === "VENCENDO") stats.vencendoTrintaDias++;
    else if (situacaoTemLanceAtivo(cota)) stats.comLanceAtivo++;
    else stats.semEstrategia++;
  }
  return stats;
}
