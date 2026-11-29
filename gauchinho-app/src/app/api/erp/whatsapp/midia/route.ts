import { contextoOperacao, exigirConversa } from "@/lib/whatsapp/operacao/acesso";
import { idSchema } from "@/lib/whatsapp/operacao/regras";
import { getInstancia, tokenDaInstancia } from "@/lib/whatsapp/cloud-api/conexoes";
import { getMetaAppConfig } from "@/lib/whatsapp/cloud-api/config";
import { graph } from "@/lib/whatsapp/cloud-api/client";

export async function GET(request: Request) {
  const ctx = await contextoOperacao();
  const params = new URL(request.url).searchParams;
  const id = idSchema.safeParse(params.get("mensagem"));
  if (!id.success) return new Response(null, { status: 404 });
  let conversa;
  try {
    conversa = await exigirConversa(ctx, params.get("conversa") ?? "");
  } catch {
    return new Response(null, { status: 404 });
  }
  const { data, error } = await ctx.db.from("whatsapp_mensagens").select("payload")
    .eq("id", id.data).eq("empresa_id", ctx.empresa).eq("instancia_id", conversa.instancia_id)
    .eq("contato_numero", conversa.numero).eq("direcao", "recebida").maybeSingle();
  const midia = data?.payload?.midia_id;
  if (error || typeof midia !== "string" || !/^\d{5,40}$/.test(midia)) return new Response(null, { status: 404 });

  try {
    const instancia = await getInstancia(ctx.empresa, conversa.instancia_id);
    if (!instancia.phone_number_id || instancia.status !== "conectado") return new Response(null, { status: 404 });
    const app = await getMetaAppConfig(instancia.app_meta_id);
    const token = tokenDaInstancia(instancia);
    const metadados = await graph<{ url: string }>(app, `${midia}?phone_number_id=${encodeURIComponent(instancia.phone_number_id)}`, token);
    const url = new URL(metadados.url);
    if (url.origin !== "https://lookaside.fbsbx.com" || url.username || url.password ||
        url.pathname !== "/whatsapp_business/attachments/") return new Response(null, { status: 502 });
    const arquivo = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` }, redirect: "error", cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!arquivo.ok || !arquivo.body) return new Response(null, { status: 502 });
    return new Response(arquivo.body, {
      headers: {
        "Content-Type": "application/octet-stream", "Content-Disposition": 'attachment; filename="anexo-whatsapp"',
        "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
