import { describe, expect, it } from "vitest";
import { ocultarCopiasLegadasSemLance } from "./cotas-legadas-lances";

const antiga = {
  id: "importacao", empresa: "empresa", administradora: "racon", grupo: "5288",
  cliente: "juca", numero: "1997", origem: "IMPORTACAO_LEGADO",
};
const confirmada = { ...antiga, id: "newcon", contrato: "12345", versao: "00" };

describe("fichas legadas em Lances e Estratégias", () => {
  it("exibe a ficha Newcon quando existe uma única confirmação e a cópia está sem histórico", () => {
    expect(ocultarCopiasLegadasSemLance([antiga, confirmada], cota => cota, () => false)).toEqual([confirmada]);
  });

  it("preserva fichas com histórico, versões distintas ou escopos diferentes", () => {
    expect(ocultarCopiasLegadasSemLance([antiga, confirmada], cota => cota, cota => cota.id === "importacao")).toHaveLength(2);
    expect(ocultarCopiasLegadasSemLance([antiga, { ...confirmada, versao: "01" }], cota => cota, () => false)).toHaveLength(2);
    expect(ocultarCopiasLegadasSemLance([antiga, { ...confirmada, empresa: "outra" }], cota => cota, () => false)).toHaveLength(2);
    expect(ocultarCopiasLegadasSemLance([antiga, confirmada, { ...confirmada, id: "outra", contrato: "12346" }], cota => cota, () => false)).toHaveLength(3);
  });
});
