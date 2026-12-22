import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { requireErpRouteAccess } from "@/lib/erp/erp-acesso-server";
import { getInstancia, salvarConexao } from "@/lib/whatsapp/cloud-api/conexoes";
import { getMetaAppConfig } from "@/lib/whatsapp/cloud-api/config";
import { autorizarLinkConexao } from "@/lib/whatsapp/cloud-api/connection-access";
import { trocarCodePorToken, validarAtivos, confirmarContaPeloToken, assinarWaba, sincronizarCoexistencia } from "@/lib/whatsapp/cloud-api/client";
import { createAdminClient } from "@/lib/supabase/admin";
import { metaId, numerosConferem, uuid } from "@/lib/whatsapp/cloud-api/validation";
import { retornoSdkMeta } from "@/lib/whatsapp/cloud-api/retorno-sdk-meta";
export const runtime = "nodejs";
const schema = z.object({ t: z.string().max(3000).optional(), instancia_id: uuid, code: z.string().min(1).max(4000), redirect_uri: z.string().max(2048).optional(), waba_id: metaId.optional(), phone_number_id: metaId.optional() })
    .refine(b => Boolean(b.t || b.waba_id));
export async function POST(request: Request) {
    let tentativa: Awaited<ReturnType<typeof getInstancia>> | null = null;
    try {
        const b = schema.parse(await request.json());
        let instancia, app, usuario;
        if (b.t) {
            const host = (await headers()).get("host");
            const link = await autorizarLinkConexao(b.t, "https://" + host);
            if (b.instancia_id !== link.instancia.id)
                throw new Error("Instância inválida.");
            instancia = link.instancia;
            app = link.app;
            usuario = link.claims.usuario_id;
            const { data, error } = await createAdminClient().from("whatsapp_conexao_tentativas").update({ consumido_em: new Date().toISOString() }).eq("id", link.claims.jti).is("consumido_em", null).gt("expira_em", new Date().toISOString()).select("id");
            if (error || !data?.length)
                throw new Error("Link expirado ou já utilizado.");
        }
        else {
            let a;
            try {
                a = await requireErpRouteAccess("whatsapp");
            }
            catch {
                return NextResponse.json({ error: "Acesso não autorizado" }, { status: 403 });
            }
            instancia = await getInstancia(a.empresaAtiva.id, b.instancia_id);
            app = await getMetaAppConfig(instancia.app_meta_id);
            usuario = a.usuario.id;
        }
        if (instancia.status === "suspenso" || instancia.status === "conectado" || !instancia.modelo?.ativo || instancia.modelo.modo === "meta_teste")
            throw new Error("Instância indisponível para conexão.");
        const redirectUri = b.t && b.redirect_uri ? retornoSdkMeta(b.redirect_uri, app.origem) : undefined;
        if (b.redirect_uri && !redirectUri) throw new Error("Endereço de retorno da Meta inválido. Abra uma nova conexão pelo ERP.");
        tentativa = instancia;
        const { access_token, expires_in } = await trocarCodePorToken(b.code, app, redirectUri).catch((erro: unknown) => {
            if (erro instanceof Error && /\(código 100, subcódigo 36008[,)]/.test(erro.message)) {
                const trace = erro.message.match(/, fbtrace ([A-Za-z0-9_-]{1,64})\)/)?.[1];
                throw new Error("A Meta recusou o código de autorização (100/36008). Confira o domínio e a URI de redirecionamento do Facebook Login for Business antes de iniciar uma nova conexão." + (trace ? " Referência Meta: " + trace : ""));
            }
            throw erro;
        });
        if (!access_token)
            throw new Error("A Meta não retornou um token de acesso.");
        const { waba, phone } = b.waba_id
            ? { waba: b.waba_id, phone: await validarAtivos(app, b.waba_id, b.phone_number_id, access_token, instancia.numero_celular) }
            : await confirmarContaPeloToken(app, access_token, instancia.numero_celular, b.phone_number_id);
        if (!numerosConferem(instancia.numero_celular, phone.display_phone_number))
            throw new Error("O número autorizado na Meta é diferente do número esperado desta instância. Selecione a instância correspondente no ERP.");
        await assinarWaba(app, waba, access_token);
        let aviso: string | null = null;
        if (instancia.coexistencia) {
            try {
                await sincronizarCoexistencia(app, phone.id, access_token);
            }
            catch {
                aviso = "Conectado, mas a sincronização de contatos/histórico não foi confirmada. Confira o compartilhamento na Meta.";
            }
        }
        const alerta = await salvarConexao({ instancia, waba, phone: phone.id, token: access_token, numero: phone.display_phone_number, nome: phone.verified_name, expira: expires_in ? new Date(Date.now() + expires_in * 1000).toISOString() : null, usuario, aviso });
        return NextResponse.json({ ok: true, alerta, aviso });
    }
    catch (e) {
        if (tentativa) {
            // Mensagens daqui já são seguras: código da Meta ou orientação, nunca token ou resposta bruta.
            const motivo = "Conexão não concluída. " + (e instanceof Error ? e.message.slice(0, 400) : "Verifique a autorização na Meta.");
            await createAdminClient().from("whatsapp_instancias").update({ status: "erro", ultimo_erro: motivo, revisao: tentativa.revisao + 1, updated_at: new Date().toISOString() }).eq("empresa_id", tentativa.empresa_id).eq("id", tentativa.id).eq("revisao", tentativa.revisao).neq("status", "suspenso");
        }
        return NextResponse.json({ error: e instanceof z.ZodError ? "Parâmetros de conexão inválidos." : e instanceof Error ? e.message : "Falha ao conectar" }, { status: 400 });
    }
}
