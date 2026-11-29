import { expect, it, vi } from "vitest";
import { gerarAnexoRegua } from "./regua-anexos";

vi.mock("server-only", () => ({}));

it("gera a imagem PNG da contemplação a partir da ficha da cota", async () => {
  const db = {
    from: vi.fn(() => ({
      select: () => ({ eq: () => ({ single: async () => ({ data: { nome: "Gauchinho Consórcios" }, error: null }) }) }),
    })),
  } as unknown as Parameters<typeof gerarAnexoRegua>[0];
  const imagem = await gerarAnexoRegua(db, "empresa", "contemplacoes", {
    referencia_id: "cota", chave: "cota:data", numero: "5566999991234", nome: "Ana Oliveira",
    cliente_id: "cliente", arquivo: null, campos: { grupo: "1270", cota: "0042", credito: 250000 },
  });
  expect(imagem?.type).toBe("image/png");
  expect(Array.from(new Uint8Array(await imagem!.slice(0, 8).arrayBuffer()))).toEqual([137,80,78,71,13,10,26,10]);
});
