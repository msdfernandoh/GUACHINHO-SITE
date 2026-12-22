import { describe, expect, it } from "vitest";
import { mesValido, resumirComissoes, resumirLeads } from "./produtividade-calculo";
import { ehMasterDaEmpresa } from "@/lib/auth/master-empresa";

describe("produtividade do consultor", () => {
  it("não conta duas vezes o lead em que é responsável e participante", () => {
    const lead = { id: "1", created_at: "2026-12-01T02:00:00Z", etapa_id: "e", status: "Novo", fechado: false };
    const r = resumirLeads([lead, lead, { ...lead, id: "2", created_at: "2026-12-10T12:00:00Z", fechado: true }], "2026-12", new Map([["e", "Proposta"]]));
    // 01/12 02:00 UTC ainda é novembro em Cuiabá.
    expect(r).toMatchObject({ total: 2, novosNoMes: 1, fechados: 1, conversao: 50 });
    expect(r.porEtapa).toEqual([{ etapa: "Fechado", quantidade: 1 }, { etapa: "Proposta", quantidade: 1 }]);
  });
  it("soma comissões do mês, ignora canceladas e não deixa a receber negativo", () => {
    const linhas = [
      { competencia: "2026-12-01", valor_previsto: "100.10", valor_pago: 50, status: "elegivel" },
      { competencia: "2026-12-01", valor_previsto: 10, valor_pago: 20, status: "paga" },
      { competencia: "2026-12-01", valor_previsto: 999, valor_pago: 0, status: "cancelada" },
      { competencia: "2027-01-01", valor_previsto: 30, valor_pago: 0, status: "prevista" },
    ];
    expect(resumirComissoes(linhas, "2026-12")).toEqual({ previsto: 110.1, pago: 70, aReceber: 50.1 });
    expect(resumirComissoes(linhas).previsto).toBe(140.1);
  });
  it("rejeita mês malformado", () => { expect(mesValido("2026-13", "2026-12")).toBe("2026-12"); expect(mesValido("2026-11", "2026-12")).toBe("2026-11"); });
  it("exige papel administrativo na empresa, não só o perfil global", () => {
    const ctx = (perfil: string, codigo: string) => ({ usuario: { perfil }, vinculoAtivo: { papel: { codigo } } });
    expect(ehMasterDaEmpresa(ctx("master", "admin_empresa"))).toBe(true);
    expect(ehMasterDaEmpresa(ctx("master", "consultor"))).toBe(false);
    expect(ehMasterDaEmpresa(ctx("srd", "admin_empresa"))).toBe(false);
  });
});
