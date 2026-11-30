type SessaoMeta = {
    type: "WA_EMBEDDED_SIGNUP";
    event: string;
    data?: Record<string, unknown>;
};

export function lerSessaoMeta(evento: Pick<MessageEvent, "origin" | "data">): SessaoMeta | null {
    try {
        const origem = new URL(evento.origin);
        const host = origem.hostname;
        if (origem.origin !== evento.origin || origem.protocol !== "https:" || origem.port ||
            (host !== "facebook.com" && !host.endsWith(".facebook.com"))) return null;
        const sessao = typeof evento.data === "string" ? JSON.parse(evento.data) : evento.data;
        if (sessao?.type !== "WA_EMBEDDED_SIGNUP" || typeof sessao.event !== "string") return null;
        return sessao;
    } catch {
        return null;
    }
}

export function aguardarAtivosMeta(registrar: (concluir: () => void) => void): Promise<void> {
    return new Promise(resolve => {
        const timer = setTimeout(resolve, 2500);
        registrar(() => {
            clearTimeout(timer);
            resolve();
        });
    });
}
