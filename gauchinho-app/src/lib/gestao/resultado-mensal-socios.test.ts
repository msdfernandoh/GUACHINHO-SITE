import { describe, expect, it } from "vitest";
import { calcularResultadoMensalSocios } from "./resultado-mensal-socios";

describe("fechamento mensal pelo caixa da empresa", () => {
  const socios = [
    { id: "1", nome: "Eroni", percentual: 50 },
    { id: "2", nome: "Fernando", percentual: 50 },
  ];

  it("mantém os impostos pagos fora do rateio e exibe a guia vinculada uma vez", () => {
    const [mes] = calcularResultadoMensalSocios(
      [
        { tipo: "ENTRADA", valor: 24891.40, data_movimento: "2026-11-10", caixa_movimento_id: "entrada" },
        { tipo: "SAIDA", valor: 3500, data_movimento: "2026-11-12", caixa_movimento_id: "despesa" },
        { tipo: "SAIDA", valor: 900, data_movimento: "2026-11-20", caixa_movimento_id: "imposto" },
      ],
      [
        { valor: 900, pago_em: "2026-11-20", caixa_movimento_id: "imposto" },
        { valor: 100, pago_em: "2026-11-23", caixa_movimento_id: null },
      ],
      socios,
      "2026-11-01",
      "2026-11-30",
    );

    expect(mes).toMatchObject({
      entradas: 24891.40,
      saidas: 3500,
      impostos: 1000,
      impostosSemSaida: 100,
      resultado: 21391.40,
    });
    expect(mes.socios.map((socio) => socio.rateio)).toEqual([10695.70, 10695.70]);
  });
});
