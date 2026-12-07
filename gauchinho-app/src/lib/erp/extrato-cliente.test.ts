import { describe, expect, it } from "vitest";
import { calcularExtratoCota, distanciaParaCima, proximidadesCota, sorteiosExtrato, type CotaExtrato } from "./extrato-cliente";

const cota: CotaExtrato = {
  id: "c", numero_grupo: "1203", numero_cota: "0493", grupo_id: "g", valor_credito: 110000,
  parcela: 1100, prazo: 180, contemplada: false, data_contemplacao: null,
  credito_atual_newcon: 110000, parcela_vigente_newcon: 1100, data_adesao_newcon: "2025-09-01",
  primeira_assembleia_newcon: "2025-11-12", venda: { data_venda: "2025-09-01", cliente_id: "cl" },
  snapshot_cota: { historico_reajustes_newcon: { registros: [
    { data_iso: "2025-01-01", preco: 100000, tipo: "I" },
    { data_iso: "2026-11-01", preco: 110000, tipo: "X", variacao_percentual: "10,0000" },
  ] } },
};

describe("extrato por cota", () => {
  it("respeita grupo em formação e recalcula parcelas no reajuste", () => {
    const dados = calcularExtratoCota(cota, "2026-11-25", "2026-11");
    expect(dados.quantidade).toBe(13);
    expect(dados.totalParcelas).toBe(13100);
    expect(dados.contratado).toBe(100000);
    expect(dados.valorizacao).toBe(10000);
    expect(dados.projecao3).toBe(146410);
    expect(dados.reajustou).toBe(true);
  });
  it("usa somente resultados ativos e a melhor distância numérica", () => {
    const dados = proximidadesCota(cota, [{
      id: "a", grupo_id: "g", assembleia_numero: 12, assembleia_data: "2026-10-10", criado_em: "2026-10-10",
      cotas: [
        { cota: "0493", modalidade: "SORTEIO", situacao_cota: "CANCELADA", percentual_lance: 0 },
        { cota: "0528", modalidade: "SORTEIO", situacao_cota: "ATIVA", percentual_lance: 0 },
        { cota: "0458", modalidade: "LANCE_FIXO", situacao_cota: "ATIVA", percentual_lance: 0 },
      ],
    }], 3000, "2026-01-01", "2026-11-25");
    // 0528 está acima da cota 0493: a apuração só sobe, então vale a 0458 (35 abaixo).
    expect(dados[0].melhor.cota).toBe("0458");
    expect(dados[0].melhor.distancia).toBe(35);
    expect(dados[0].percentual).toBeCloseTo(98.833333);
  });
  it("conta a distância sempre subindo a partir do número apurado", () => {
    expect(distanciaParaCima(580, 652, 900)).toBe(72);
    expect(distanciaParaCima(727, 652, 900)).toBe(825); // dá a volta no grupo
    expect(distanciaParaCima(727, 652, null)).toBeNaN();
  });
  it("marca a própria cota contemplada e o lance não pago", () => {
    const base = { grupo_id: "g", criado_em: "2026-10-10" };
    const r = proximidadesCota(cota, [
      { ...base, id: "a", assembleia_numero: 10, assembleia_data: "2026-08-10", cotas: [{ cota: "0493-00", modalidade: "LANCE_LIVRE", situacao_cota: "DESCLASSIFICADA", percentual_lance: 40 }] },
      { ...base, id: "b", assembleia_numero: 11, assembleia_data: "2026-09-10", cotas: [{ cota: "0493-00", modalidade: "LANCE_LIVRE", situacao_cota: "ATIVA", percentual_lance: 40 }] },
      { ...base, id: "c", assembleia_numero: 12, assembleia_data: "2026-10-10", cotas: [{ cota: "0493-00", modalidade: "SORTEIO", situacao_cota: "ATIVA", percentual_lance: 0 }] },
    ], 3000, "2026-01-01", "2026-11-25", new Set(["g:493:2026-09-10"]));
    expect(r.map((a) => a.evento?.tipo)).toEqual(["contemplada", "sem_pagamento", "sem_pagamento"]);
  });
  it("retorna os sorteios oficiais por situação a partir da versão vigente da assembleia", () => {
    const base = { grupo_id: "g", assembleia_numero: 55, assembleia_data: "2026-08-13" };
    const dados = proximidadesCota(cota, [
      { ...base, id: "antiga", criado_em: "2026-08-13", cotas: [
        { cota: "1005-00", modalidade: "SORTEIO", situacao_cota: "ATIVA", percentual_lance: 0 },
      ] },
      { ...base, id: "vigente", criado_em: "2026-08-14", cotas: [
        { cota: "1006-00", modalidade: "SORTEIO", situacao_cota: "ATIVA", percentual_lance: 0 },
        { cota: "0999-01", modalidade: "SORTEIO", situacao_cota: "CANCELADA", percentual_lance: 0 },
        { cota: "1021-00", modalidade: "LANCE_FIXO", situacao_cota: "ATIVA", percentual_lance: 40 },
      ] },
    ], 2000, "2026-01-01", "2026-11-25");
    expect(dados).toHaveLength(1);
    expect(dados[0]).toMatchObject({ sorteadasAtivas: ["1006-00"], sorteadasCanceladas: ["0999-01"] });
  });
  it("informa ausência de histórico e de parcela sem estimar um total", () => {
    const dados = calcularExtratoCota({ ...cota, snapshot_cota: {}, parcela_vigente_newcon: null }, "2026-11-25", "2026-11");
    expect(dados.totalParcelas).toBeNull();
    expect(dados.contratado).toBeNull();
  });
});

it("usa a pedra registrada para distância e percentual e não substitui pedra ausente por lance", () => {
  const dados = sorteiosExtrato("0493-00", [{ data: "2026-10-10" }, { data: "2026-09-10" }],
    [{ data: "2026-10-10", pedra: 528 }, { data: "2026-11-10", pedra: 458 }], 3000);
  expect(dados).toEqual([
    { data: "2026-11-10", pedra: 458, distancia: 35, percentual: expect.closeTo(98.8333, 4) },
    { data: "2026-10-10", pedra: 528, distancia: 2965, percentual: expect.closeTo(1.1667, 4) },
    { data: "2026-09-10", pedra: null, distancia: null, percentual: null },
  ]);
});

it("consolida as datas de sorteio do grupo 1453 na data oficial da assembleia", () => {
  const dados = sorteiosExtrato("0707", [
    { data: "2026-08-13", numero: 15 }, { data: "2026-09-14", numero: 16 },
    { data: "2026-10-15", numero: 17 }, { data: "2026-11-12", numero: 18 },
  ], [
    { data: "2026-09-12", pedra: 1028 }, { data: "2026-10-14", pedra: 637 },
    { data: "2026-11-11", pedra: 2376 },
  ], 3000);
  expect(dados.map(({ data, pedra }) => [data, pedra])).toEqual([
    ["2026-11-12", 2376], ["2026-10-15", 637], ["2026-09-14", 1028], ["2026-08-13", null],
  ]);
});

it("prioriza número da assembleia e preserva datas que não podem ser conciliadas", () => {
  const dados = sorteiosExtrato("0707", [
    { data: "2026-08-02", numero: 15 },
    { data: "2026-09-14", numero: 16 }, { data: "2026-09-25", numero: 17 },
  ], [
    { data: "2026-07-29", numero: 15, pedra: 1111 }, { data: "2026-09-12", pedra: 1028 },
  ], 3000);
  expect(dados.map(({ data, pedra }) => [data, pedra])).toEqual([
    ["2026-09-25", null], ["2026-09-14", null], ["2026-09-12", 1028], ["2026-08-02", 1111],
  ]);
});

it("exclui as pedras anteriores à primeira assembleia dos grupos novos", () => {
  const pedras1553 = [
    { data: "2026-09-12", pedra: 28 }, { data: "2026-10-14", pedra: 137 },
    { data: "2026-11-11", pedra: 476 },
  ];
  const realizadas1553 = [{ data: "2026-11-12", numero: 1 }];
  expect(sorteiosExtrato("0539", realizadas1553, pedras1553, 700, "2026-11-10")).toEqual([
    { data: "2026-11-12", pedra: 476, distancia: 63, percentual: 91 },
  ]);
  expect(sorteiosExtrato("0539", [], [{ data: "2026-11-11", pedra: 1376 }], 5000, "2026-12-10")).toEqual([]);
});

it("mantém a pedra apurada antes da estreia quando está vinculada à primeira assembleia", () => {
  expect(sorteiosExtrato("0539", [{ data: "2026-12-10", numero: 1 }],
    [{ data: "2026-12-09", pedra: 476 }], 5000, "2026-12-10")).toMatchObject([
    { data: "2026-12-10", pedra: 476 },
  ]);
});
