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

  it("exibe a cota ativa do Newcon quando a cópia do repasse foi arquivada com grupo vinculado errado", () => {
    const repasse = { ...antiga, numero: "2018", grupo: "1463", codigoGrupo: "001453", arquivadaPorVinculo: true, copiaAtiva: false };
    const newcon = { ...confirmada, origem: "OPERACIONAL", numero: "2018", grupo: "1453", codigoGrupo: "1453 IMÓVEL", ativaNewcon: true };
    expect(ocultarCopiasLegadasSemLance([repasse, newcon], cota => cota, () => false)).toEqual([newcon]);
    expect(ocultarCopiasLegadasSemLance([repasse, newcon], cota => cota, cota => cota.id === repasse.id)).toEqual([repasse, newcon]);
    expect(ocultarCopiasLegadasSemLance([{ ...repasse, arquivadaPorVinculo: false }, newcon], cota => cota, () => false)).toHaveLength(2);
  });
});
