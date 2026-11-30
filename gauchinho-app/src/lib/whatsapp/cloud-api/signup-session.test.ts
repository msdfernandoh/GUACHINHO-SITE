import { afterEach, describe, expect, it, vi } from "vitest";
import { aguardarAtivosMeta, lerSessaoMeta } from "./signup-session";

afterEach(() => vi.useRealTimers());

describe("dados de sessão da Meta", () => {
    const data = JSON.stringify({
        type: "WA_EMBEDDED_SIGNUP",
        event: "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING",
        data: { waba_id: "1234567" },
    });

    it("reconhece o retorno de coexistência em um subdomínio oficial", () => {
        expect(lerSessaoMeta({ origin: "https://business.facebook.com", data })?.data?.waba_id).toBe("1234567");
    });

    it.each(["http://www.facebook.com", "https://evilfacebook.com", "https://facebook.com.example.org"])("rejeita %s", origin => {
        expect(lerSessaoMeta({ origin, data })).toBeNull();
    });

    it("libera a troca quando o evento chega depois do código", async () => {
        vi.useFakeTimers();
        let concluir!: () => void;
        const espera = aguardarAtivosMeta(fn => { concluir = fn; });
        concluir();
        await espera;
        expect(vi.getTimerCount()).toBe(0);
    });

    it("libera a busca pelo token quando a Meta não entrega o evento", async () => {
        vi.useFakeTimers();
        const espera = aguardarAtivosMeta(() => {});
        await vi.advanceTimersByTimeAsync(2500);
        await espera;
    });
});
