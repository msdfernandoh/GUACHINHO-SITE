import { describe, expect, it } from "vitest";
import { embutidoAoUsarTetoNewcon, lerTetoLanceLivreNewcon, sugerirTetoLanceLivre } from "./teto-lance-livre";

const resultado = (numero: number, valores: number[]) => ({
  id: "a", grupo_id: "g", assembleia_numero: numero, assembleia_data: "2026-12-01", criado_em: "2026-12-02",
  cotas: valores.map((percentual_lance, i) => ({
    cota: String(i), modalidade: "LANCE_LIVRE", situacao_cota: "ATIVA", percentual_lance,
  })),
});

describe("sugestão de teto do lance livre", () => {
  it("usa o limite individual do Newcon até o dia da assembleia", () => {
    const snapshot = { lance_livre_newcon: { percentual: 31.6692, assembleia: "2026-12-14" } };
    expect(lerTetoLanceLivreNewcon(snapshot, "2026-12-08")).toBe(31.6692);
    expect(lerTetoLanceLivreNewcon(snapshot, "2026-12-14")).toBe(31.6692);
    expect(lerTetoLanceLivreNewcon(snapshot, "2026-12-15")).toBeNull();
    expect(lerTetoLanceLivreNewcon({ lanceLivreReferenciaHistorica: 32.2248 }, "2026-12-08")).toBeNull();
    expect(embutidoAoUsarTetoNewcon(22.224, 25)).toBe(22.224);
    expect(embutidoAoUsarTetoNewcon(31.6692, 40)).toBe(31);
  });
  it("ignora grupo no início e resultado com um único lance", () => {
    expect(sugerirTetoLanceLivre(resultado(1, [51.25, 51.25]), 180)).toBeNull();
    expect(sugerirTetoLanceLivre(resultado(60, [51.25]), 100)).toBeNull();
  });
  it("sugere apenas quando os lances coincidem no grupo com prazo avançado", () => {
    expect(sugerirTetoLanceLivre(resultado(45, [51.25, 51.25]), 100)).toBe(51.25);
    expect(sugerirTetoLanceLivre(resultado(52, [51.25, 52.099]), 100)).toBeNull();
  });
});
