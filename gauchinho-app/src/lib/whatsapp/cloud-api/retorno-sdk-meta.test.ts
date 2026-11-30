import { describe, expect, it } from "vitest";
import { retornoSdkMeta } from "./retorno-sdk-meta";

const origem = "https://admin.gauchinhoconsorcios.com.br";
const destino = "https://staticxx.facebook.com/x/connect/xd_arbiter/?version=46";
const uri = destino + "#cb=abc&origin=" + encodeURIComponent(origem + "/sessao") + "&domain=admin.gauchinhoconsorcios.com.br&relation=opener&frame=def";

describe("retorno do diálogo Meta", () => {
    it("conserva a URI exata, inclusive o fragmento da sessão", () => {
        expect(retornoSdkMeta(uri, origem)).toBe(uri);
    });
    it("rejeita destinos externos e origens de outro site", () => {
        expect(retornoSdkMeta(uri.replace("staticxx.facebook.com", "externo.example"), origem)).toBeUndefined();
        expect(retornoSdkMeta(uri, "https://outro.example")).toBeUndefined();
        expect(retornoSdkMeta(uri.replace("/xd_arbiter/", "/outro/"), origem)).toBeUndefined();
    });
});
