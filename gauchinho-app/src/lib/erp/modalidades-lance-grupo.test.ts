import { describe, expect, it } from "vitest";
import { classificarModalidadesLanceGrupo } from "./modalidades-lance-grupo";

describe("modalidades oficiais de lance", () => {
  const cadastro = [
    { nome: "40% embutido + reduzida", percentual_lance_embutido: 40, ordem: 0 },
    { nome: "Lance fixo 25%", percentual_lance_embutido: 25, ordem: 1 },
    { nome: "Lance fixo 50% (40% embutido + 10% próprio)", percentual_lance_embutido: 40, ordem: 2 },
  ];

  it("separa os dois fixos e os limites de embutido do grupo 1533", () => {
    const dados = classificarModalidadesLanceGrupo(cadastro, [
      { tipo: "Sorteio (Ativas)" }, { tipo: "Lance Fixo - 25,0000%" },
      { tipo: "2o Lance Fixo - 50,0000%" }, { tipo: "2o Lance Fixo - 50,0000%" },
    ], 40);
    expect(dados.map(m => [m.tipo, m.percentual, m.embutidoMaximo])).toEqual([
      ["LIVRE", null, 40], ["FIXO", 25, 25], ["SEGUNDO_FIXO", 50, 40],
    ]);
  });

  it("usa a ordem do cadastro quando faltam regras oficiais", () => {
    const dados = classificarModalidadesLanceGrupo([...cadastro].reverse(), null, 40);
    expect(dados.map(m => m.percentual)).toEqual([null, 25, 50]);
  });

  it("reconhece o ordinal sem confundi-lo com o percentual ou trocar um teto zero", () => {
    const dados = classificarModalidadesLanceGrupo([
      { nome: "2º Lance Fixo 50%", percentual_lance_embutido: 0 },
    ], null, 40);
    expect(dados.find(m => m.tipo === "SEGUNDO_FIXO")).toMatchObject({ percentual: 50, embutidoMaximo: 0 });
    expect(dados.some(m => m.tipo === "FIXO")).toBe(false);
  });
});
