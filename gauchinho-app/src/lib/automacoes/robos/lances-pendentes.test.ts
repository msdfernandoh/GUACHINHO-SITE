import { describe, expect, it } from "vitest";
import { incluiLancePendente, motivosLancePendente } from "./lances-pendentes.mjs";

const hoje = "2026-12-07";
const estrategia = { ativa: true, lance_livre_ativo: true, lance_livre_percentual: 30, lance_livre_valor: 30000 };
const ofertada = { ...estrategia, ultimo_lance_ofertado_em: "2026-11-10T12:00:00Z", data_vencimento: "2027-04-10" };

describe("escopo do lote de lances", () => {
  it("seleciona primeiro lance e renovação vencida nos modos correspondentes", () => {
    const primeiro = motivosLancePendente(estrategia, [], hoje);
    const vencida = motivosLancePendente({ ...ofertada, data_vencimento: "2026-12-06" }, [], hoje);
    expect(primeiro).toEqual(["PRIMEIRO"]);
    expect(vencida).toEqual(["VENCIDO"]);
    expect(incluiLancePendente(primeiro, "PRIMEIROS")).toBe(true);
    expect(incluiLancePendente(vencida, "PENDENTES")).toBe(false);
    expect(incluiLancePendente(vencida, "ALTERADOS")).toBe(false);
    expect(motivosLancePendente({ ...ofertada, data_vencimento: hoje }, [], hoje)).toEqual([]);
  });

  it("reconhece mudança de valor depois de ofertar e ignora edição de comentário ou reversão", () => {
    const alterada = { ...ofertada, lance_livre_valor: 32000 };
    const evento = { created_at: "2026-11-14T12:00:00Z", estado_anterior: ofertada, estado_novo: alterada };
    expect(motivosLancePendente(alterada, [evento], hoje)).toEqual(["ALTERADO"]);
    expect(motivosLancePendente(ofertada, [evento], hoje)).toEqual([]);
    expect(motivosLancePendente(ofertada, [{ ...evento, estado_novo: { ...ofertada, observacoes: "revisado" } }], hoje)).toEqual([]);
    expect(motivosLancePendente({ ...alterada, ultimo_lance_ofertado_em: "2026-11-15T12:00:00Z" }, [evento], hoje)).toEqual([]);
  });

  it("desconsidera estratégias inativas e oferece uma cota alterada e vencida no mesmo lote", () => {
    expect(motivosLancePendente({ ...estrategia, ativa: false }, [], hoje)).toEqual([]);
    const mudada = { ...ofertada, lance_livre_valor: 32000, data_vencimento: "2026-12-06" };
    const motivos = motivosLancePendente(mudada, [{
      created_at: "2026-11-14T12:00:00Z", estado_anterior: ofertada, estado_novo: mudada,
    }], hoje);
    expect(motivos).toEqual(["ALTERADO", "VENCIDO"]);
    expect(incluiLancePendente(motivos, "PENDENTES")).toBe(true);
  });
});
