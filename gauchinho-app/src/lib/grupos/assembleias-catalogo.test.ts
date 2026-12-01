import { describe, expect, it } from "vitest";
import { calcularCicloGrupoDatas, calcularPrazoAssembleiasGrupo } from "./prazos";
import { reajusteAnualProximo } from "./reajuste-anual";

describe("assembleias no catálogo público", () => {
  const grupo = { prazo_total: 220, prazo_restante: 195, parcelas_realizadas: 25 };
  it("exibe o número confirmado pelo robô na tabela e nos ajustes", () => {
    const oficial = { ...grupo, ultima_assembleia_numero: 29 };
    expect(calcularPrazoAssembleiasGrupo(oficial)).toMatchObject({ prazoRestanteAtual: 191, parcelasRealizadasAtuais: 29 });
    expect(calcularCicloGrupoDatas(oficial)).toMatchObject({ prazoRestante: 191, parcelasRealizadas: 29 });
  });

  it("preserva a contagem legada quando o robô ainda não informou um resultado", () => {
    expect(calcularPrazoAssembleiasGrupo(grupo).parcelasRealizadasAtuais).toBe(25);
    expect(calcularPrazoAssembleiasGrupo({ ...grupo, ultima_assembleia_numero: 0 }).parcelasRealizadasAtuais).toBe(0);
  });

  it("mostra o aniversário a até 60 dias, inclusive na virada do ano", () => {
    const regra = { data_primeira_assembleia: "2026-01-02", tipo_reajuste_anual: "FIXO", reajuste_anual_percentual: 5 };
    expect(reajusteAnualProximo(regra, "2026-11-02")).toBeNull();
    expect(reajusteAnualProximo(regra, "2026-11-03")).toEqual({ dias: 60, data: "2027-01-02" });
    expect(reajusteAnualProximo(regra, "2027-01-02")).toEqual({ dias: 0, data: "2027-01-02" });
    expect(reajusteAnualProximo(regra, "2027-01-03")).toBeNull();
    expect(reajusteAnualProximo({ ...regra, tipo_reajuste_anual: null }, "2026-12-01")).toBeNull();
  });
});
