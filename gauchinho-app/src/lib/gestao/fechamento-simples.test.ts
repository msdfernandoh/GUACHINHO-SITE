import { describe, expect, it } from "vitest";
import { calcularFechamentoSimples } from "./fechamento-simples";

const socios = [
  { id: "f", nome: "Fernando", percentual: 50 },
  { id: "e", nome: "Eroni", percentual: 50 },
];

describe("calcularFechamentoSimples", () => {
  it("conta despesa paga do bolso como saída do mês e devolve ao sócio no acerto", () => {
    const resultado = calcularFechamentoSimples({
      socios,
      meses: [{ mes: "2026-12", entrou: 1000, saiuEmpresa: 200, pagoBolso: { f: 100 }, comissao: {} }],
      reservaImpostos: 0,
      reservaConsultores: 0,
      retiradas: {},
    });
    expect(resultado.meses[0]).toMatchObject({ entrou: 1000, saiu: 300, sobrou: 700 });
    expect(resultado.acerto.metade.map((s) => s.aReceber)).toEqual([450, 350]);
  });

  it("modo comissão: cada um fica com a sua e divide o resto ao meio", () => {
    const resultado = calcularFechamentoSimples({
      socios,
      meses: [{ mes: "2026-11", entrou: 1000, saiuEmpresa: 400, pagoBolso: {}, comissao: { f: 500, e: 100 } }],
      reservaImpostos: 0,
      reservaConsultores: 0,
      retiradas: {},
    });
    // sobrou 600; comissões 600; resto 0
    expect(resultado.meses[0].partes.comissao.map((p) => p.valor)).toEqual([500, 100]);
    expect(resultado.meses[0].partes.metade.map((p) => p.valor)).toEqual([300, 300]);
  });

  it("desconta meses negativos, reservas e retiradas; os dois modos somam o mesmo total", () => {
    const resultado = calcularFechamentoSimples({
      socios,
      meses: [
        { mes: "2026-09", entrou: 100, saiuEmpresa: 500, pagoBolso: {}, comissao: { f: 50 } },
        { mes: "2026-10", entrou: 2000, saiuEmpresa: 300, pagoBolso: { f: 0.01 }, comissao: { f: 800, e: 300 } },
      ],
      reservaImpostos: 200,
      reservaConsultores: 100,
      retiradas: { f: 100 },
    });
    expect(resultado.totais.mesesNegativos).toBe(1);
    expect(resultado.totais.perdaMesesNegativos).toBe(-400);
    const soma = (modo: "metade" | "comissao") =>
      Math.round(resultado.acerto[modo].reduce((t, s) => t + s.aReceber * 100, 0)) / 100;
    expect(soma("metade")).toBe(soma("comissao"));
    // caixa: 2100 entrou - 800 saiu da empresa - 300 reservas - 100 retirada = 900
    expect(soma("metade")).toBe(900);
  });

  it("recusa quadro de sócios que não soma 100%", () => {
    expect(() => calcularFechamentoSimples({
      socios: [{ id: "f", nome: "F", percentual: 60 }],
      meses: [],
      reservaImpostos: 0,
      reservaConsultores: 0,
      retiradas: {},
    })).toThrow();
  });
});

describe("contasQuePodemFaltar", () => {
  it("aponta contas fixas do mês anterior que sumiram, ignorando eventos e parcelas", async () => {
    const { contasQuePodemFaltar } = await import("./fechamento-simples");
    const anterior = [
      { descricao: "Luz", fornecedor: "Energisa", valor: 1000, centro: "Administrativo" },
      { descricao: "Impressora (4/8)", fornecedor: "Martinello", valor: 114, centro: "Administrativo" },
      { descricao: "Buffet", fornecedor: "Buffet X", valor: 900, centro: "Eventos" },
      { descricao: "Telefone", fornecedor: "Vivo", valor: 220, centro: "Administrativo" },
    ];
    const atual = [{ descricao: "Impressora (5/8)", fornecedor: "Martinello", valor: 114, centro: "Administrativo" }, { descricao: "VIVO", fornecedor: "vivo", valor: 224, centro: "Administrativo" }];
    expect(contasQuePodemFaltar(anterior, atual).map((item) => item.fornecedor)).toEqual(["Energisa"]);
  });
});
