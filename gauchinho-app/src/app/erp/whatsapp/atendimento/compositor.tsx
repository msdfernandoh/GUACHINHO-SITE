"use client";

import { useActionState } from "react";
import { enviarTextoAtendimento } from "./actions";

export function CompositorAtendimento({ conversaId, envioId }: { conversaId: string; envioId: string }) {
  const [estado, action, pendente] = useActionState(enviarTextoAtendimento, { erro: null, enviado: false });
  return <form action={action} className="space-y-2">
    <input type="hidden" name="conversa_id" value={conversaId} />
    <input type="hidden" name="id_envio" value={envioId} />
    <label htmlFor="texto-whatsapp" className="block text-sm font-medium">Mensagem de WhatsApp</label>
    <textarea id="texto-whatsapp" name="texto" maxLength={4096} rows={3} className="w-full rounded border bg-transparent p-2" />
    <label className="block text-sm">Anexo opcional · até 750 KB
      <input type="file" name="arquivo" accept="image/jpeg,image/png,audio/mpeg,video/mp4,application/pdf" className="block w-full" />
    </label>
    <button disabled={pendente || estado.enviado || Boolean(estado.erro)}
      className="rounded bg-emerald-700 px-4 py-2 font-medium text-white disabled:opacity-60">
      {pendente ? "Enviando…" : "Enviar mensagem"}
    </button>
    {estado.erro && <p role="alert">{estado.erro}</p>}
    {estado.enviado && <p role="status">Envio registrado.</p>}
  </form>;
}
