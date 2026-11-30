export function retornoSdkMeta(valor: string | null, origem: string): string | undefined {
    if (!valor || valor.length > 2048) return;
    try {
        const url = new URL(valor);
        if (!["https://staticxx.facebook.com", "https://www.facebook.com"].includes(url.origin)
            || url.username || url.password || url.pathname !== "/x/connect/xd_arbiter/") return;
        const params = new URLSearchParams(url.hash.slice(1));
        const origemSdk = new URL(params.get("origin") || "");
        if (origemSdk.origin !== origem || params.get("domain") !== origemSdk.hostname) return;
        return valor;
    } catch { return; }
}

export function abrirLoginMeta(appId: string, abrir: () => void, registrar: (uri: string) => void) {
    // O SDK abre o diálogo por GET ou submete um formulário a uma janela about:blank.
    const capturar = (destino: string, campos?: URLSearchParams) => {
        try {
            const url = new URL(destino);
            if (!["https://www.facebook.com", "https://web.facebook.com"].includes(url.origin)
                || !/^\/(?:v\d+\.\d+\/)?dialog\/oauth\/?$/.test(url.pathname)) return;
            const obter = (nome: string) => campos?.get(nome) ?? url.searchParams.get(nome);
            if (obter("client_id") !== appId) return;
            const uri = retornoSdkMeta(obter("redirect_uri"), window.location.origin);
            if (uri) registrar(uri);
        } catch { /* O diálogo também pode começar sem um endereço. */ }
    };
    const original = window.open;
    const observer = new MutationObserver(() => {});
    observer.observe(document.documentElement, { childList: true, subtree: true });
    window.open = function(url, target, features) {
        if (url) capturar(String(url));
        return original.call(window, url, target, features);
    };
    try {
        abrir();
    } finally {
        window.open = original;
        const mudancas = observer.takeRecords();
        observer.disconnect();
        for (const mudanca of mudancas) {
            for (const node of Array.from(mudanca.addedNodes)) {
                if (!(node instanceof HTMLFormElement)) continue;
                const campos = new URLSearchParams();
                for (const nome of ["client_id", "redirect_uri"]) {
                    const campo = node.elements.namedItem(nome);
                    if (campo instanceof HTMLInputElement) campos.set(nome, campo.value);
                }
                capturar(node.action, campos);
            }
        }
    }
}
