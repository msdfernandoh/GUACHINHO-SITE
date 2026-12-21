import { describe, expect, it } from "vitest";
import { lerCotasTexto } from "@/lib/contempladas/parser";
import { analisarImportacaoCartas } from "./importacao";
import { ajustarMensagemCartas } from "./parser";

const HOJE = new Date(2026, 11, 21);
const OFERTAS = [
  ["IMÓVEL", "1.510.000,00", "615.000,00", "164 x 10.975", "4.200", "1.800.000,00", "10/01"],
  ["VEÍCULO", "53.600,00", "20.000,00", "75 x 904", "680,00", "67.800,00", "10/01"],
  ["VEÍCULO", "56.000,00", "23.000,00", "100 x 598,45", "680,00", "59.900,00", "10/02"],
  ["VEÍCULO", "110.000,00", "43.000,00", "84 x 1.519,60", "1.360,00", "127.700,00", "10/01"],
  ["IMÓVEL", "383.000,00", "155.000,00", "152 x 2.867", "1.680,00", "436.000,00", "10/01"],
  ["IMÓVEL", "765.000,00", "295.000,00", "141 x 6.283", "2.520", "886.000,00", "10/01"],
  ["IMÓVEL", "507.000,00", "218.000,00", "170 x 3.479", "1.840,00", "592.000,00", "10/01"],
];

const MENSAGEM = [
  "🔥*OPORTUNIDADES*🔥",
  OFERTAS.map(([tipo, credito, entrada, prazo, taxa, saldo, vencimento]) => [
    tipo === "IMÓVEL" ? "*RACON CONSÓRCIOS - IMÓVEL* 🏡" : "*RACON VEÍCULO*🚘",
    "",
    `*Crédito: R$ ${credito}*`,
    `Entrada: *R$\u00a0${entrada}*`,
    `${tipo === "IMÓVEL" || credito === "110.000,00" ? "Prazo médio" : "Prazo"}: *${prazo}*`,
    "",
    `Transferência: R$ ${taxa}`,
    `Saldo devedor: R$ ${saldo}`,
    `Vencimento: ${vencimento}`,
  ].join("\n")).join("\n**********\n\n"),
  "cartas contempladas ou contempladasracon.com.br",
].join("\n").replace(/\*/g, "\\*").split("\n").join("\\\n");

describe("prévia de importação de contempladas", () => {
  it("mantém as sete ofertas e os vencimentos no portal dos parceiros", () => {
    const cotas = lerCotasTexto(MENSAGEM, { tipo: "FIXO", valor: 1_000 }).map((linha) => linha.cota);
    expect(cotas.map((c) => c?.vencimento_mes)).toEqual([1, 1, 2, 1, 1, 1, 1]);
    expect(cotas[2]).toMatchObject({ tipo: "automovel", credito: 56000, parcela: 598.45, transferencia: 680 });
    expect(cotas[4]).toMatchObject({ tipo: "imovel", credito: 383000, parcela: 2867, entrada: 156000 });
  });
  it("monta as sete ofertas da mensagem mesmo com asteriscos escapados", () => {
    const { itens } = analisarImportacaoCartas(MENSAGEM, 1_000, {}, true, HOJE);
    expect(itens.map((c) => [
      c.tipo_carta, c.credito, c.entrada_original, c.prazo_quantidade, c.valor_parcela,
      c.taxa_transferencia, c.saldo_devedor, c.proxima_parcela_data,
    ])).toEqual([
      ["imovel", 1510000, 615000, 164, 10975, 4200, 1800000, "2027-01-10"],
      ["automovel", 53600, 20000, 75, 904, 680, 67800, "2027-01-10"],
      ["automovel", 56000, 23000, 100, 598.45, 680, 59900, "2027-02-10"],
      ["automovel", 110000, 43000, 84, 1519.6, 1360, 127700, "2027-01-10"],
      ["imovel", 383000, 155000, 152, 2867, 1680, 436000, "2027-01-10"],
      ["imovel", 765000, 295000, 141, 6283, 2520, 886000, "2027-01-10"],
      ["imovel", 507000, 218000, 170, 3479, 1840, 592000, "2027-01-10"],
    ]);
    expect(itens.every((c) => c.administradora === "RACON" && c.erro === null)).toBe(true);
    expect(itens[1].entrada).toBe(21000);
    const ajustada = analisarImportacaoCartas(ajustarMensagemCartas(MENSAGEM), 1_000, {}, true, HOJE).itens;
    expect(ajustada.map((c) => c.credito)).toEqual(itens.map((c) => c.credito));
  });

  it("mapeia colunas desconhecidas da planilha sem descartar a primeira oferta", () => {
    const tabela = "RACON\tVeículo\t53.600,00\t20.000,00\t75\t904,00\t10/01";
    const mapa = {
      administradora: 0, tipo_carta: 1, credito: 2, entrada: 3,
      prazo_quantidade: 4, valor_parcela: 5, proxima_parcela_data: 6,
    };
    expect(analisarImportacaoCartas(tabela, 0, mapa, false, HOJE).itens).toMatchObject([
      { administradora: "RACON", tipo_carta: "automovel", credito: 53600, entrada: 20000,
        prazo_quantidade: 75, valor_parcela: 904, proxima_parcela_data: "2027-01-10", erro: null },
    ]);
  });

  it("reconhece cabeçalhos e permite corrigir a origem de um campo", () => {
    const tabela = "Tipo;Administradora;Cota;Crédito;Sinal\nImóvel;RACON;500.000;100.000;50.000";
    const previa = analisarImportacaoCartas(tabela, 0, {}, true, HOJE);
    expect(previa.itens[0]).toMatchObject({ credito: 100000, erro: "Entrada não encontrada." });
    const ajustada = analisarImportacaoCartas(tabela, 0, { credito: 2, entrada: 4 }, true, HOJE);
    expect(ajustada.itens[0]).toMatchObject({ credito: 500000, entrada: 50000, erro: null });
  });

  it("permite mapear campos da mensagem que vieram com nomes diferentes", () => {
    const texto = "RACON VEÍCULO\nBenefício: 53.600\nSinal: 20.000\nMensalidade: 75 x 904";
    const previa = analisarImportacaoCartas(texto, 0, { credito: 0, entrada: 1, prazo: 2 }, true, HOJE);
    expect(previa.colunas).toEqual(["Benefício", "Sinal", "Mensalidade"]);
    expect(previa.itens[0]).toMatchObject({ credito: 53600, entrada: 20000, valor_parcela: 904, erro: null });
  });
});
