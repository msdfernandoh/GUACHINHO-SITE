import "server-only";
import { getInstancia, tokenDaInstancia } from "@/lib/whatsapp/cloud-api/conexoes";
import { getMetaAppConfig, graphBase } from "@/lib/whatsapp/cloud-api/config";
import type { Contexto, Conversa } from "./acesso";
import { podeResponderLivre } from "./regras";

const tipos = new Map<string, "image" | "audio" | "video" | "document">([
  ["image/jpeg", "image"], ["image/png", "image"], ["audio/mpeg", "audio"],
  ["video/mp4", "video"], ["application/pdf", "document"],
]);

export async function carregarAnexoWhatsApp(ctx: Contexto, conversa: Conversa, arquivo: File) {
  const tipo = tipos.get(arquivo.type);
  if (!tipo || arquivo.size < 1 || arquivo.size > 750_000) throw new Error("Use imagem, MP3, MP4 ou PDF de até 750 KB.");
  if (!podeResponderLivre(conversa)) {
    throw new Error("Anexos exigem conversa aberta com resposta nas últimas 24 horas.");
  }
  const instancia = await getInstancia(ctx.empresa, conversa.instancia_id);
  if (!instancia.phone_number_id || instancia.status !== "conectado" ||
      !instancia.modelo?.ativo || !instancia.modelo.permite_atendimento || instancia.modelo.modo === "meta_teste") {
    throw new Error("Instância indisponível para anexos.");
  }
  const media_id = await publicarMidiaMeta(instancia, arquivo);
  const { error } = await ctx.db.from("whatsapp_midias").insert({
    empresa_id: ctx.empresa, instancia_id: instancia.id, conversa_id: conversa.id,
    criado_por_id: ctx.usuario, media_id,
  });
  if (error) throw new Error("Não foi possível registrar o anexo.");
  return { tipo, media_id, nome: arquivo.name.slice(0, 120) };
}

export async function publicarMidiaMeta(instancia: Awaited<ReturnType<typeof getInstancia>>, arquivo: File) {
  const tipo = tipos.get(arquivo.type);
  const limite = tipo === "document" ? 10 * 1024 * 1024 : tipo === "video" ? 16_000_000 : 5_000_000;
  if (!tipo || arquivo.size < 1 || arquivo.size > limite) throw new Error("Formato ou tamanho de mídia inválido.");
  if (!instancia.phone_number_id || instancia.status !== "conectado" || !instancia.modelo?.ativo || instancia.modelo.modo === "meta_teste") {
    throw new Error("Instância indisponível para anexos.");
  }
  const app = await getMetaAppConfig(instancia.app_meta_id);
  const form = new FormData();
  form.set("messaging_product", "whatsapp");
  form.set("file", arquivo);
  const resposta = await fetch(`${graphBase(app)}/${instancia.phone_number_id}/media`, {
    method: "POST", body: form, headers: { Authorization: `Bearer ${tokenDaInstancia(instancia)}` },
    signal: AbortSignal.timeout(15000), redirect: "error",
  });
  const resultado = await resposta.json().catch(() => null);
  if (!resposta.ok || typeof resultado?.id !== "string" || !/^\d{5,40}$/.test(resultado.id)) {
    throw new Error("A Meta não confirmou o carregamento do anexo.");
  }
  return resultado.id as string;
}
