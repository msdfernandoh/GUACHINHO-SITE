import "server-only";
import { graphBase, type MetaAppConfig } from "./config";
import { metaId, numerosConferem } from "./validation";
// Erros da Meta podem ecoar credenciais. Expor apenas código/subcódigo, nunca payload bruto.
export async function graph<T>(app: MetaAppConfig, path: string, token: string, body?: object): Promise<T> {
    const res = await fetch(graphBase(app) + "/" + path, { method: body ? "POST" : "GET", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}), cache: "no-store", signal: AbortSignal.timeout(20000) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.error)
        throw new Error("Meta: falha na operação (código " + (Number(json.error?.code) || res.status) + ", subcódigo " + (Number(json.error?.error_subcode) || 0) + "). Confira token, permissões e ativos no painel da Meta.");
    return json as T;
}
// Envia as credenciais apenas no corpo. Quando disponível, reaproveita o retorno do diálogo SDK.
export async function trocarCodePorToken(code: string, app: MetaAppConfig, redirectUri?: string): Promise<{ access_token: string; expires_in?: number }> {
    if (!app.appId || !app.appSecret || !app.configId)
        throw new Error("App da Meta incompleto no SaaS.");
    const res = await fetch(graphBase(app) + "/oauth/access_token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: app.appId, client_secret: app.appSecret, code, ...(redirectUri ? { redirect_uri: redirectUri } : {}) }).toString(), cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20000) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.error) {
        const trace = typeof json.error?.fbtrace_id === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(json.error.fbtrace_id) ? ", fbtrace " + json.error.fbtrace_id : "";
        throw new Error("Meta: falha na operação (código " + (Number(json.error?.code) || res.status) + ", subcódigo " + (Number(json.error?.error_subcode) || 0) + trace + "). Confira token, permissões e ativos no painel da Meta.");
    }
    return json;
}
export type TelefoneMeta = {
    id: string;
    display_phone_number: string;
    verified_name?: string;
    quality_rating?: string;
};
function listarTelefonesMeta(app: MetaAppConfig, waba: string, token: string) {
    return graph<{
        data: TelefoneMeta[];
        paging?: { next?: string };
    }>(app, waba + "/phone_numbers?fields=id,display_phone_number,verified_name&limit=100", token);
}
export async function validarAtivos(app: MetaAppConfig, waba: string, phone: string | undefined, token: string, numeroEsperado?: string | null) {
    const dados = await listarTelefonesMeta(app, waba, token);
    // Só aceitar ID comprovadamente pertencente à WABA autorizada. Não seguir URLs arbitrárias.
    const telefones = dados.data ?? [];
    const candidatos = phone
        ? telefones.filter(p => p.id === phone)
        : telefones.filter(p => numerosConferem(numeroEsperado ?? null, p.display_phone_number));
    const telefone = candidatos.length === 1 ? candidatos[0] : undefined;
    if (!telefone?.display_phone_number || !metaId.safeParse(telefone.id).success || (!phone && dados.paging?.next))
        throw new Error(phone
            ? "Número não encontrado na WABA informada. Confira os IDs na Meta."
            : "A Meta não confirmou um número único para este cadastro na conta WhatsApp autorizada.");
    return telefone;
}
export async function confirmarContaPeloToken(app: MetaAppConfig, token: string, esperado: string | null, phoneId?: string) {
    if (!esperado) throw new Error("Cadastre o número esperado da instância antes de conectar.");
    const { data } = await graph<{
        data?: { is_valid?: boolean; app_id?: string | number; granular_scopes?: { scope?: string; target_ids?: string[] }[] };
    }>(app, "debug_token?input_token=" + encodeURIComponent(token), app.appId + "|" + app.appSecret);
    if (!data?.is_valid || String(data.app_id) !== app.appId)
        throw new Error("A Meta não confirmou a autorização para o app desta instância.");
    const contas = [...new Set((data.granular_scopes ?? [])
        .filter(p => p.scope === "whatsapp_business_management")
        .flatMap(p => p.target_ids ?? [])
        .filter(id => metaId.safeParse(id).success))];
    if (!contas.length || contas.length > 20)
        throw new Error("A Meta aceitou a autorização, mas não compartilhou a conta WhatsApp com o ERP. Abra uma nova tentativa e conclua a seleção do número cadastrado até o botão Finalizar.");
    const resultados = await Promise.all(contas.map(async waba => {
        const lista = await listarTelefonesMeta(app, waba, token);
        if (lista.paging?.next)
            throw new Error("A Meta não confirmou um número único entre as contas autorizadas.");
        return (lista.data ?? []).filter(p => numerosConferem(esperado, p.display_phone_number))
            .map(phone => ({ waba, phone }));
    }));
    const candidatos = resultados.flat();
    if (candidatos.length !== 1 || !metaId.safeParse(candidatos[0].phone.id).success ||
        (phoneId && candidatos[0].phone.id !== phoneId))
        throw new Error("A Meta não confirmou um número único que corresponda ao cadastro desta instância.");
    return candidatos[0];
}
export async function assinarWaba(app: MetaAppConfig, waba: string, token: string) { const r = await graph<{
    success: boolean;
}>(app, waba + "/subscribed_apps", token, {}); if (r.success !== true)
    throw new Error("A Meta não confirmou a assinatura da WABA."); }
export async function sincronizarCoexistencia(app: MetaAppConfig, phone: string, token: string) { for (const sync_type of ["smb_app_state_sync", "history"])
    await graph(app, phone + "/smb_app_data", token, { messaging_product: "whatsapp", sync_type }); }
export async function enviarMensagem(app: MetaAppConfig, phone: string, token: string, body: object) { const r = await graph<{
    messages?: {
        id: string;
    }[];
}>(app, phone + "/messages", token, { messaging_product: "whatsapp", ...body }); const id = r.messages?.[0]?.id; if (!id)
    throw new Error("A Meta não confirmou o identificador da mensagem."); return id; }
