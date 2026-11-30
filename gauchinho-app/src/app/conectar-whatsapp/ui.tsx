"use client";
import { useEffect, useRef, useState } from "react";
import { abrirLoginMeta } from "@/lib/whatsapp/cloud-api/retorno-sdk-meta";
import { lerSessaoMeta, aguardarAtivosMeta } from "@/lib/whatsapp/cloud-api/signup-session";
import { metaId, erroSignup } from "@/lib/whatsapp/cloud-api/validation";
type Meta = {
    appId: string;
    configId: string;
    graphVersion: string;
};
declare global {
    interface Window {
        FB?: {
            init: (p: Record<string, unknown>) => void;
            login: (cb: (r: unknown) => void, p: Record<string, unknown>) => void;
        };
        fbAsyncInit?: () => void;
    }
}
export default function ConectarClient({ token, instancia, meta, retorno }: {
    token: string;
    instancia: {
        id: string;
        nome: string;
        numero: string | null;
        coexistencia: boolean;
    };
    meta: Meta;
    retorno: string;
}) {
    const [ready, setReady] = useState(false);
    const [busy, setBusy] = useState(false);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [tentativaEnviada, setTentativaEnviada] = useState(false);
    const envioEmCurso = useRef(false);
    const eventRef = useRef<{
        waba_id?: string;
        phone_number_id?: string;
    }>({});
    const esperandoEvento = useRef<(() => void) | null>(null);
    const tentando = useRef(false);
    const erroRef = useRef("");
    const alive = useRef(true);
    useEffect(() => {
        alive.current = true; // Remover o bearer da barra e do histórico antes de carregar scripts externos.
        window.history.replaceState(null, "", "/conectar-whatsapp");
        const init = () => { window.FB?.init({ appId: meta.appId, cookie: true, xfbml: false, autoLogAppEvents: false, version: meta.graphVersion }); setReady(true); };
        if (window.FB)
            init();
        else {
            window.fbAsyncInit = init;
            const js = document.createElement("script");
            js.id = "facebook-jssdk";
            js.src = "https://connect.facebook.net/en_US/sdk.js";
            js.async = true;
            js.onerror = () => setErro("Não foi possível carregar a conexão da Meta. Confira bloqueios de popups e scripts.");
            document.body.appendChild(js);
        }
        return () => { alive.current = false; };
    }, [meta.appId, meta.graphVersion]);
    useEffect(() => {
        const listener = (event: MessageEvent) => {
            if (!tentando.current) return;
            const sessao = lerSessaoMeta(event);
            if (!sessao) return;
            const erro = erroSignup(sessao);
            if (erro) {
                if (eventRef.current.waba_id) return;
                erroRef.current = erro;
                esperandoEvento.current?.();
                if (!envioEmCurso.current) {
                    tentando.current = false;
                    setErro(erro);
                    setBusy(false);
                }
                return;
            }
            if (!["FINISH", "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING", "FINISH_ONLY_WABA", "FINISH_GRANT_ONLY_API_ACCESS"].includes(sessao.event)) return;
            const waba = metaId.safeParse(sessao.data?.waba_id);
            const telefone = metaId.safeParse(sessao.data?.phone_number_id);
            if (!waba.success) return;
            eventRef.current = {
                waba_id: waba.data,
                phone_number_id: telefone.success ? telefone.data : undefined,
            };
            esperandoEvento.current?.();
        };
        window.addEventListener("message", listener);
        return () => {
            window.removeEventListener("message", listener);
            esperandoEvento.current?.();
        };
    }, []);
    async function concluir(code: string, redirectUri?: string) { try {
        if (!alive.current || envioEmCurso.current)
            return;
        if (erroRef.current)
            throw new Error(erroRef.current);
        envioEmCurso.current = true;
        if (!eventRef.current.waba_id) {
            await aguardarAtivosMeta(concluirEspera => { esperandoEvento.current = concluirEspera; });
            esperandoEvento.current = null;
        }
        if (!alive.current) return;
        if (erroRef.current && !eventRef.current.waba_id) throw new Error(erroRef.current);
        setTentativaEnviada(true);
        const res = await fetch("/api/erp/whatsapp/conectar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: token, instancia_id: instancia.id, code, redirect_uri: redirectUri, ...eventRef.current }) });
        const j = await res.json();
        if (!res.ok)
            throw new Error(j.error || "Falha ao conectar.");
        setSucesso("WhatsApp conectado. " + (j.alerta || j.aviso || "Retorne ao ERP e atualize a tela."));
        if (window.opener)
            window.opener.postMessage({ type: "GAUCHINHO_WHATSAPP_CONNECTED", instancia_id: instancia.id }, retorno);
    }
    catch (e) {
        setErro(e instanceof Error ? e.message : "Falha na conexão.");
    }
    finally {
        tentando.current = false;
        if (!tentativaEnviada && erroRef.current && !eventRef.current.waba_id) envioEmCurso.current = false;
        setBusy(false);
    } }
    function conectar() { if (!window.FB || tentando.current || envioEmCurso.current)
        return; setErro(""); erroRef.current = ""; eventRef.current = {}; tentando.current = true; setBusy(true); try {
        let retornoSdk: string | undefined;
        const sdk = window.FB;
        abrirLoginMeta(meta.appId, () => sdk.login((r: unknown) => { const code = (r as {
            authResponse?: {
                code?: string;
            };
        })?.authResponse?.code; if (code) {
            void concluir(code, retornoSdk);
        }
        else {
            tentando.current = false;
            setBusy(false);
            setTimeout(() => setErro(erroRef.current || "A Meta não autorizou a conexão. Reabra pelo ERP para tentar novamente."), 350);
        } }, { config_id: meta.configId, response_type: "code", override_default_response_type: true, extras: { setup: {}, ...(instancia.coexistencia ? { featureType: "whatsapp_business_app_onboarding" } : {}), sessionInfoVersion: "3" } }), uri => { retornoSdk = uri; });
    }
    catch {
        tentando.current = false;
        setErro("Não foi possível abrir a Meta. Libere popups e tente novamente.");
        setBusy(false);
    } }
    return <main className="mx-auto my-12 max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-slate-950 shadow-sm"><p className="text-sm font-bold text-emerald-700">Conexão oficial com a Meta</p><h1 className="mt-2 text-2xl font-bold">{instancia.nome}</h1><p className="mt-3">Número cadastrado: <strong>{instancia.numero || "Confira com o suporte"}</strong></p><p className="my-4 text-sm text-slate-600">{instancia.coexistencia ? "Na janela da Meta, autorize a conta e leia o QR com o WhatsApp Business do celular. O número continua funcionando no aparelho." : "Na janela da Meta, selecione a conta e o número cadastrado para esta franquia."}</p>{sucesso ? <><p role="status" className="rounded-lg bg-emerald-50 p-4 text-emerald-900">{sucesso}</p><a className="mt-4 inline-block underline" href={retorno + "/erp/whatsapp?instancia_id=" + encodeURIComponent(instancia.id)}>Voltar ao ERP</a></> : tentativaEnviada && !busy ? <button className="rounded-lg border px-4 py-2 text-sm font-semibold" onClick={() => window.close()}>Fechar e voltar ao ERP</button> : <button disabled={!ready || busy} onClick={conectar} className="rounded-lg bg-emerald-700 px-5 py-3 font-bold text-white disabled:opacity-50">{busy ? "Conectando…" : ready ? "Conectar pela Meta" : "Carregando Meta…"}</button>}{erro && <p role="alert" className="mt-4 text-sm text-red-700">{erro}</p>}<p className="mt-6 text-xs text-slate-500">O link expira em dez minutos e autoriza uma única tentativa. As configurações são gerenciadas pelo administrador SaaS.</p></main>;
}
