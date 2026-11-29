import Link from "next/link";
import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";
import { contextoOperacao } from "@/lib/whatsapp/operacao/acesso";
import { carregarConversa, listarConversas } from "@/lib/whatsapp/operacao/conversas";
import { idSchema, podeResponderLivre } from "@/lib/whatsapp/operacao/regras";
import { alterarSituacaoWhatsApp, gerarResumoWhatsApp, salvarNotaWhatsApp } from "./actions";
import { CompositorAtendimento } from "./compositor";

export const dynamic = "force-dynamic";

export default async function AtendimentoWhatsAppPage({ searchParams }: {
  searchParams: Promise<{ conversa?: string }>;
}) {
  const ctx = await contextoOperacao();
  const { conversa } = await searchParams;
  const id = idSchema.safeParse(conversa);
  if (conversa && !id.success) notFound();

  const [lista, detalhe] = await Promise.all([
    listarConversas(ctx),
    id.success ? carregarConversa(ctx, id.data) : null,
  ]);
  const janelaAberta = detalhe && podeResponderLivre(detalhe.conversa);
  const envioId = randomUUID();
  return <main className="space-y-5">
    <header>
      <Link href="/erp/whatsapp" className="text-sm font-medium text-blue-700 hover:underline">Voltar ao WhatsApp</Link>
      <h1 className="mt-2 text-2xl font-bold">Atendimento WhatsApp</h1>
      {ctx.gestor && !ctx.escopo.proprios && <Link href="/erp/whatsapp/atendimento/reguas"
        className="mt-2 inline-block text-sm font-medium text-blue-700 hover:underline">Régua de disparo</Link>}
    </header>
    <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
      <nav aria-label="Conversas recentes" className="max-h-[70vh] overflow-y-auto rounded-lg border p-3">
        {lista.length === 0 && <p>Nenhuma conversa disponível.</p>}
        {lista.map(item => <Link key={item.id} href={`?conversa=${item.id}`}
          aria-current={item.id === detalhe?.conversa.id ? "page" : undefined}
          className="block rounded px-3 py-2 hover:bg-slate-100 aria-[current=page]:bg-blue-100 dark:hover:bg-slate-800 dark:aria-[current=page]:bg-blue-950">
          <span className="block break-words font-semibold">{item.nome || item.numero}</span>
          <span className="text-sm">{item.status === "encerrada" ? "Encerrada" : "Aberta"}</span>
        </Link>)}
      </nav>
      {detalhe ? <section className="min-w-0 space-y-4 rounded-lg border p-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{detalhe.conversa.nome || detalhe.conversa.numero}</h2>
          <form action={alterarSituacaoWhatsApp}>
            <input type="hidden" name="conversa_id" value={detalhe.conversa.id} />
            <input type="hidden" name="status" value={detalhe.conversa.status === "aberta" ? "encerrada" : "aberta"} />
            <button className="rounded border px-3 py-2 text-sm">
              {detalhe.conversa.status === "aberta" ? "Encerrar conversa" : "Reabrir conversa"}
            </button>
          </form>
        </header>
        <ul aria-label="Mensagens" className="max-h-[55vh] space-y-2 overflow-y-auto">
          {detalhe.mensagens.map(msg => <li key={msg.id}
            className={`w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-lg px-3 py-2 ${msg.direcao === "enviada" ? "ml-auto bg-blue-100 dark:bg-blue-950" : "bg-slate-100 dark:bg-slate-800"}`}>
            <p>{msg.conteudo || msg.template_nome || msg.tipo}</p>
            {msg.temAnexo && <a className="text-sm underline" href={`/api/erp/whatsapp/midia?conversa=${detalhe.conversa.id}&mensagem=${msg.id}`}>Baixar anexo</a>}
            <p className="text-xs">{new Date(msg.criada_em).toLocaleString("pt-BR", { timeZone: "America/Cuiaba" })} · {msg.status}</p>
          </li>)}
        </ul>
        {janelaAberta ? <CompositorAtendimento key={envioId} conversaId={detalhe.conversa.id} envioId={envioId} /> :
          <p className="text-sm">O envio de texto está disponível em conversas abertas com resposta nas últimas 24 horas.</p>}
        <section className="space-y-2 border-t pt-4">
          <h3 className="font-semibold">Resumo interno · últimos sete dias</h3>
          {detalhe.resumo && <div className="rounded border p-3">
            {detalhe.resumo.parcial && <p className="text-sm font-medium">Resumo parcial</p>}
            <p className="whitespace-pre-wrap break-words">{detalhe.resumo.conteudo}</p>
          </div>}
          <form action={gerarResumoWhatsApp}>
            <input type="hidden" name="conversa_id" value={detalhe.conversa.id} />
            <button className="rounded border px-3 py-2">Gerar resumo com IA</button>
          </form>
        </section>
        <section className="space-y-2 border-t pt-4">
          <h3 className="font-semibold">Notas internas</h3>
          <ul className="space-y-2">
            {detalhe.notas.map(nota => <li key={nota.id} className="whitespace-pre-wrap break-words rounded border p-2">{nota.conteudo}</li>)}
          </ul>
          <form action={salvarNotaWhatsApp} className="space-y-2">
            <input type="hidden" name="conversa_id" value={detalhe.conversa.id} />
            <label htmlFor="nota-whatsapp" className="block text-sm font-medium">Nova nota interna</label>
            <textarea id="nota-whatsapp" name="conteudo" required maxLength={8000} rows={3} className="w-full rounded border bg-transparent p-2" />
            <button className="rounded bg-blue-700 px-4 py-2 font-medium text-white">Salvar nota</button>
          </form>
        </section>
      </section> : <p className="rounded-lg border p-4">Selecione uma conversa para ver as mensagens.</p>}
    </div>
  </main>;
}
