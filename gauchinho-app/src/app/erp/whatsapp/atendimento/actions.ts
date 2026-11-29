"use server";

import { revalidatePath } from "next/cache";
import { contextoOperacao, exigirConversa } from "@/lib/whatsapp/operacao/acesso";
import { enviarNaConversa } from "@/lib/whatsapp/operacao/envio";
import { gerarResumoConversa } from "@/lib/whatsapp/operacao/resumo";
import { carregarAnexoWhatsApp } from "@/lib/whatsapp/operacao/midia";

export async function alterarSituacaoWhatsApp(form: FormData) {
  const ctx = await contextoOperacao();
  const conversa = await exigirConversa(ctx, String(form.get("conversa_id") ?? ""));
  const status = form.get("status");
  if (status !== "aberta" && status !== "encerrada") throw new Error("Situação inválida.");
  if (conversa.status === status) return;

  const { data, error } = await ctx.db.from("whatsapp_conversas").update({
    status, encerrada_em: status === "encerrada" ? new Date().toISOString() : null,
    revisao: conversa.revisao + 1,
  }).eq("empresa_id", ctx.empresa).eq("id", conversa.id)
    .eq("revisao", conversa.revisao).select("id").maybeSingle();
  if (error || !data) throw new Error("A conversa mudou. Atualize a página e confira a situação.");
  revalidatePath("/erp/whatsapp/atendimento");
}

export async function gerarResumoWhatsApp(form: FormData) {
  const ctx = await contextoOperacao();
  await gerarResumoConversa(ctx, String(form.get("conversa_id") ?? ""));
  revalidatePath("/erp/whatsapp/atendimento");
}

export async function enviarTextoAtendimento(
  _estado: { erro: string | null; enviado: boolean },
  form: FormData,
) {
  const ctx = await contextoOperacao();
  try {
    const conversa = await exigirConversa(ctx, String(form.get("conversa_id") ?? ""));
    const arquivo = form.get("arquivo");
    const texto = String(form.get("texto") ?? "").trim();
    const entrada = arquivo instanceof File && arquivo.size
      ? { ...await carregarAnexoWhatsApp(ctx, conversa, arquivo), legenda: texto.slice(0, 1024) || undefined }
      : { tipo: "text", texto };
    await enviarNaConversa(ctx, conversa, String(form.get("id_envio") ?? ""), entrada);
    revalidatePath("/erp/whatsapp/atendimento");
    return { erro: null, enviado: true };
  } catch (erro) {
    revalidatePath("/erp/whatsapp/atendimento");
    return { erro: erro instanceof Error ? erro.message : "Não foi possível confirmar o envio.", enviado: false };
  }
}

export async function salvarNotaWhatsApp(form: FormData) {
  const ctx = await contextoOperacao();
  const conversa = await exigirConversa(ctx, String(form.get("conversa_id") ?? ""));
  const conteudo = String(form.get("conteudo") ?? "").trim();
  if (conteudo.length < 1 || conteudo.length > 8000) throw new Error("Confira o conteúdo da nota.");
  const { error } = await ctx.db.from("whatsapp_notas_internas").insert({
    empresa_id: ctx.empresa,
    conversa_id: conversa.id,
    autor_id: ctx.usuario,
    conteudo,
  });
  if (error) throw new Error("Não foi possível gravar a nota interna.");
  revalidatePath("/erp/whatsapp/atendimento");
}
