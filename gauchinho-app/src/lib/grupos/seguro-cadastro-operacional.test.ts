import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fatorSeguroGrupo, parseSeguroInput } from "./seguro";

describe("seguro do cadastro operacional", () => {
  it.each(["0.046", "0,0460%", "0.00046"])("preserva a taxa mensal de %s", (entrada) => {
    const fator = fatorSeguroGrupo(parseSeguroInput(entrada));
    expect(fator).toBeCloseTo(0.00046, 10);
    expect(Math.round(254000 * fator * 100) / 100).toBe(116.84);
  });

  it("usa o leitor decimal para o seguro ao salvar o grupo", () => {
    const action = readFileSync("src/app/platform/grupos-actions.ts", "utf8");
    expect(action).toMatch(/seguroPercentual = parseSeguroInput/);
  });
});
