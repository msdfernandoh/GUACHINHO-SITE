import { describe, expect, it } from "vitest";
import { lerCotasTexto } from "./parser";

const linhas = [
  "1;207.500;103.000;103;2.184;jan/F;RANDON",
  "2;214.000;103.000;47;3.532;jan/F;RANDON",
  "3;202.300;86.000;51;3.648,56;jan/F;RANDON",
  "4;165.000;68.000;38;3.803;dez/F;RANDON",
  "5;165.000;68.000;38;3.803;dez/F;RANDON",
  "6;165.000;68.000;38;3.803;dez/F;RANDON",
  "7;168.200;69.000;37;4.028;jan/F;RANDON",
  "8;106.300;46.000;36;2.464,13;fev/F;RANDON",
  "9;99.000;40.000;51;2.256;dez/B;RANDON",
  "10;95.500;38.000;51;2.001;fev/J;RANDON",
  "11;128.000;53.000;46;2.671;fev/J;RANDON",
  "12;107.500;47.000;46;2.223;fev/J;RANDON",
  "13;140.200;47.000;36;3.835;fev/J;RANDON",
  "14;107.000;55.000;60;1.344;fev/C;RACON",
  "15;94.100;39.000;56;1.561;fev/C;RACON",
];

describe("leitura da tabela de veículos", () => {
  const semAgio = { tipo: "FIXO", valor: 0 } as const;

  it("reconhece PCL, VALOR PARCE, VENC e a administradora em OBS", () => {
    const texto = ["COTAS CONTEMPLADAS DE VEÍCULOS", "Nº;CRÉDITO;ENTRADA;PCL;VALOR PARCE;VENC;OBS", ...linhas].join("\n");
    const cotas = lerCotasTexto(texto, semAgio);
    expect(cotas).toHaveLength(15);
    expect(cotas.every((linha) => linha.erro === null && linha.cota?.tipo === "automovel")).toBe(true);
    expect(cotas[2].cota).toMatchObject({ administradora: "randon", parcela: 3648.56, vencimento_mes: 1 });
    expect(cotas[2].cota?.saldo_devedor).toBe(186076.56);
    expect(cotas.slice(3, 6).map((linha) => linha.cota?.credito)).toEqual([165000, 165000, 165000]);
    expect(cotas[8].cota?.vencimento_mes).toBe(12);
    expect(cotas[14].cota).toMatchObject({ administradora: "racon", prazo: 56, parcela: 1561, vencimento_mes: 2 });
  });

  it("preserva o mês abreviado na resposta do leitor de imagem", () => {
    const texto = "Nº: 8 | Administradora: Randon | Tipo: veículo | Crédito: R$ 106.300,00 | Entrada: R$ 46.000,00 | Prazo: 36 | Parcela: R$ 2.464,13 | Vencimento: fev/F";
    expect(lerCotasTexto(texto, semAgio)[0].cota).toMatchObject({
      administradora: "randon", entrada: 46000, prazo: 36, parcela: 2464.13, vencimento_mes: 2, saldo_devedor: 88708.68,
    });
  });

  it("usa a soma das parcelas para saldo vazio ou zero e conserva o saldo informado", () => {
    const texto = [
      "Administradora: RACON | Tipo: imóvel | Crédito: 561.000 | Entrada: 272.440 | Prazo: 190 | Parcela: 3.392",
      "Administradora: RACON | Tipo: imóvel | Crédito: 611.000 | Entrada: 94.440 | Prazo: 29 | Parcela: 26.643 | Saldo Devedor: 0",
      "Administradora: RACON | Tipo: imóvel | Crédito: 765.000 | Entrada: 325.600 | Prazo: 141 | Parcela: 6.283 | Saldo Devedor: 886.000",
    ].join("\n");
    expect(lerCotasTexto(texto, semAgio).map((linha) => linha.cota?.saldo_devedor)).toEqual([644480, 772647, 886000]);
  });
});
