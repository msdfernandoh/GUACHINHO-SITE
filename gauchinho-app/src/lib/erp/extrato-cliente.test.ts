import { describe, expect, it } from "vitest";
import { calcularExtratoCota, cotasDoExtrato, distanciaParaCima, nomeArquivoExtrato, proximidadesCota, sorteiosExtrato, type CotaExtrato } from "./extrato-cliente";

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

describe("distância até a cota sorteada pela Racon", () => {
  const sorteio = (data: string, ativas: string[], canceladas: string[] = []) => ({ data, sorteadasAtivas: ativas, sorteadasCanceladas: canceladas });
  it("mede todas as assembleias pela cota sorteada, com volta ao início do grupo", () => {
    expect(sorteiosExtrato("1776", [sorteio("2026-12-14", ["1747-00"], ["1747-01"]), sorteio("2026-07-14", ["1866-00"], ["1866-01"])], 2000)).toEqual([
      { data: "2026-12-14", distancia: 29, percentual: expect.closeTo(98.55, 4) },
      { data: "2026-07-14", distancia: 1910, percentual: expect.closeTo(4.5, 4) },
    ]);
  });
  it("usa a mais próxima quando há várias e a cancelada quando não há ativa", () => {
    expect(sorteiosExtrato("0500", [sorteio("2026-12-14", ["0446-00", "0669-00", "0490-00"], ["0499-01"]), sorteio("2022-04-14", [], ["0498-01"])], 900)
      .map((s) => s.distancia)).toEqual([10, 2]);
  });
  it("não estima quando a assembleia não teve cota sorteada", () => {
    expect(sorteiosExtrato("0500", [sorteio("2026-03-12", [])], 3000)).toEqual([{ data: "2026-03-12", distancia: null, percentual: null }]);
  });
});

describe("nome do arquivo e cota sem número", () => {
  it("salva como nome-mes-ano, sem acentos e sem a palavra extrato", () => {
    expect(nomeArquivoExtrato("José & Conceição LTDA.", "2026-12")).toBe("jose-conceicao-ltda-12-2026.pdf");
    expect(nomeArquivoExtrato("  ", "2026-01")).toBe("cliente-01-2026.pdf");
  });
  it("mantém só cotas ativas e retira a cópia ativa de cota já contemplada", () => {
    const c = (id: string, status: string, numero_cota: string | null) => ({ id, status, contemplada: status === "contemplada", grupo_id: "g", numero_cota });
    expect(cotasDoExtrato([c("a", "ativa", "1"), c("b", "contemplada", "2"), c("c", "ativa", "2"), c("d", "cancelada", "3"), c("e", "ativa", null)])
      .map((x) => x.id)).toEqual(["a", "e"]);
  });
  it("não falha quando a cota ainda não tem número", () => {
    const resultado = { id: "a", grupo_id: "g", assembleia_numero: 1, assembleia_data: "2026-11-12", criado_em: "2026-11-12",
      cotas: [{ cota: "0100-00", modalidade: "SORTEIO", percentual_lance: 0, situacao_cota: "ATIVA" }] };
    const [a] = proximidadesCota({ ...cota, grupo_id: "g", numero_cota: null }, [resultado], 900, "2026-01-01", "2026-12-31");
    expect(a).toMatchObject({ evento: null, percentual: null, sorteadasAtivas: ["0100-00"] });
  });
});
