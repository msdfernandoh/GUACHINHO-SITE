import { describe, expect, it } from "vitest";
import { cotaNoFiltroLance, cotaTemNumeroParaLance, resumirCotasLances } from "./lances-painel";

describe("painel de lances", () => {
  it("contabiliza toda cota uma vez, inclusive canceladas e estratégias inativas", () => {
    const stats = resumirCotasLances([
      { statusCota: "ativa", contemplada: false, situacaoOperacional: "CONFIRMADO" },
      { statusCota: "ativa", contemplada: false, situacaoOperacional: "VENCENDO" },
      { statusCota: "ativa", contemplada: false, situacaoOperacional: "VENCIDO" },
      { statusCota: "ativa", contemplada: false, situacaoOperacional: "INATIVO" },
      { statusCota: "ativa", contemplada: false, situacaoOperacional: "SEM_ESTRATEGIA" },
      { statusCota: "cancelada", contemplada: true, situacaoOperacional: "ATIVO" },
      { statusCota: "contemplada", contemplada: false, situacaoOperacional: "ATIVO" },
      { statusCota: "quitada", contemplada: false, situacaoOperacional: "ATIVO" },
    ]);
    expect(stats).toEqual({
      totalCotas: 8, comLanceAtivo: 1, semEstrategia: 2, vencendoTrintaDias: 1,
      vencidos: 1, contempladas: 1, canceladas: 1, outrosStatus: 1,
    });
  });

  it("mantém fichas sem um número de cota válido fora da execução", () => {
    for (const numero of [null, "", "S/N", "0000", "12a", "12345"]) {
      expect(cotaTemNumeroParaLance(numero)).toBe(false);
    }
    for (const numero of ["0012", "12", " 12 "]) {
      expect(cotaTemNumeroParaLance(numero)).toBe(true);
    }
  });

  it("exclui contempladas e canceladas dos filtros operacionais mesmo com estratégia antiga ativa", () => {
    const ativa = {
      statusCota: "ativa", contemplada: false, situacaoOperacional: "ATIVO" as const,
      numeroCota: "0159", revisaoLance: "2026-12-08T23:00:00Z", motivosPendenciaLance: ["PRIMEIRO"],
    };
    for (const filtro of ["ATIVO", "A_EXECUTAR"]) {
      expect(cotaNoFiltroLance(ativa, filtro)).toBe(true);
      expect(cotaNoFiltroLance({ ...ativa, contemplada: true }, filtro)).toBe(false);
      expect(cotaNoFiltroLance({ ...ativa, statusCota: "contemplada" }, filtro)).toBe(false);
      expect(cotaNoFiltroLance({ ...ativa, statusCota: "cancelada" }, filtro)).toBe(false);
    }
    expect(cotaNoFiltroLance({ ...ativa, numeroCota: null }, "A_EXECUTAR")).toBe(false);
    expect(cotaNoFiltroLance({ ...ativa, motivosPendenciaLance: ["VENCIDO"] }, "A_EXECUTAR")).toBe(false);
  });
});
