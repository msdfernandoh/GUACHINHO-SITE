"use client";

import { useEffect, useRef, useState } from "react";
import { FileUp, Smartphone, Users } from "lucide-react";
import {
  contatosDoSeletor,
  dividirEmLotes,
  parseArquivoContatos,
  suportaSeletorContatos,
  type ContactInput,
  type ContatoSeletor,
} from "@/lib/contatos/importacao";

type ResultadoSalvar = { ok: boolean; count?: number; duplicatesIgnored?: number; error?: string };

/**
 * Importação de contatos frios: arquivo CSV/VCF (qualquer aparelho) e
 * a agenda pela Contact Picker API, que só existe no
 * Chrome do Android — o próprio usuário escolhe quais contatos compartilhar.
 */
export function ImportarContatos({
  salvar,
  onConcluido,
  variante = "admin",
}: {
  salvar: (items: ContactInput[]) => Promise<ResultadoSalvar>;
  onConcluido?: (mensagem: string, ok: boolean) => void;
  variante?: "admin" | "app";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [seletor, setSeletor] = useState(false);
  const [guiaTodos, setGuiaTodos] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [mensagem, setMensagem] = useState<{ texto: string; ok: boolean } | null>(null);

  useEffect(() => { setSeletor(suportaSeletorContatos(typeof navigator === "undefined" ? undefined : navigator)); }, []);

  async function enviar(itens: ContactInput[]) {
    if (!itens.length) { finalizar("Nenhum contato com telefone foi encontrado.", false); return; }
    setOcupado(true);
    let importados = 0;
    let repetidos = 0;
    try {
      for (const lote of dividirEmLotes(itens)) {
        const resultado = await salvar(lote);
        if (!resultado.ok) { finalizar(resultado.error ?? "Não foi possível importar.", false); return; }
        importados += resultado.count ?? 0;
        repetidos += resultado.duplicatesIgnored ?? 0;
      }
      finalizar(`${importados} contatos importados${repetidos ? `; ${repetidos} repetidos foram consolidados.` : "."}`, true);
    } catch {
      finalizar("Não foi possível importar. Tente um arquivo menor.", false);
    } finally {
      setOcupado(false);
    }
  }

  function finalizar(texto: string, ok: boolean) {
    setMensagem({ texto, ok });
    onConcluido?.(texto, ok);
  }

  async function importarArquivo(file?: File) {
    if (!file) return;
    await enviar(parseArquivoContatos(file.name, await file.text()));
    if (inputRef.current) inputRef.current.value = "";
  }

  async function extrairDoCelular() {
    const contacts = (navigator as Navigator & { contacts?: { select: (props: string[], opts: { multiple: boolean }) => Promise<ContatoSeletor[]> } }).contacts;
    if (!contacts) return;
    try {
      const selecionados = await contacts.select(["name", "tel", "email"], { multiple: true });
      if (!selecionados.length) return;
      await enviar(contatosDoSeletor(selecionados));
    } catch {
      finalizar("O celular não liberou os contatos. Tente de novo ou importe um arquivo VCF.", false);
    }
  }

  const botaoPrimario = variante === "app"
    ? "inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-black text-zinc-950 disabled:opacity-50"
    : "inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500 disabled:opacity-50";
  const botaoSecundario = variante === "app"
    ? "inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-600 px-4 py-3 text-sm font-black text-zinc-100 disabled:opacity-50"
    : "inline-flex items-center gap-2 rounded-lg border border-blue-400 px-4 py-2 text-sm font-semibold text-blue-200 hover:bg-blue-500/10 disabled:opacity-50";

  return (
    <div className="space-y-2">
      <div className={`flex flex-wrap gap-2 ${variante === "app" ? "flex-col sm:flex-row" : "justify-end"}`}>
        {seletor && (<>
          <button type="button" disabled={ocupado} aria-expanded={guiaTodos} className={botaoPrimario} onClick={() => setGuiaTodos((aberto) => !aberto)}>
            <Users className="h-4 w-4" />Trazer todos os contatos
          </button>
          <button type="button" disabled={ocupado} className={botaoSecundario} onClick={extrairDoCelular}>
            <Smartphone className="h-4 w-4" />Escolher contatos
          </button>
        </>)}
        <input ref={inputRef} hidden type="file" accept=".csv,.vcf,text/csv,text/vcard,text/x-vcard" onChange={(event) => importarArquivo(event.target.files?.[0])} />
        <button type="button" disabled={ocupado} className={seletor ? botaoSecundario : botaoPrimario} onClick={() => inputRef.current?.click()}>
          <FileUp className="h-4 w-4" />{ocupado ? "Importando…" : "Importar CSV ou VCF"}
        </button>
      </div>
      {seletor && guiaTodos && (
        <div data-testid="guia-todos" className={`space-y-3 rounded-xl border p-4 text-left text-sm ${variante === "app" ? "border-zinc-700 text-zinc-200" : "border-slate-300 bg-white text-slate-800"}`}>
          <p><b>Agenda inteira num arquivo só.</b> No app Contatos do Google: “Organizar” › “Exportar para arquivo” › salve. Em outros aparelhos: menu › “Gerenciar contatos” › “Exportar”. Depois volte aqui e envie o arquivo.</p>
          <button type="button" disabled={ocupado} className={botaoPrimario} onClick={() => inputRef.current?.click()}><FileUp className="h-4 w-4" />Enviar arquivo com todos</button>
          <p>Ou abra a agenda: se o seu Chrome mostrar a caixa de selecionar todos no topo, marque e conclua.</p>
          <button type="button" disabled={ocupado} className={botaoSecundario} onClick={extrairDoCelular}><Smartphone className="h-4 w-4" />Abrir agenda</button>
        </div>
      )}
      {!seletor && variante === "app" && (
        <p className="text-xs leading-relaxed text-zinc-400" data-testid="orientacao-vcf">
          Neste navegador não dá para escolher os contatos direto da agenda (isso só funciona no Chrome do Android).
          No iPhone: abra o app Contatos, toque em “Listas” › segure “Todos os Contatos” › “Exportar”, salve o arquivo .vcf e use “Importar CSV ou VCF”.
          No Android, em Contatos › Gerenciar contatos › Exportar, também é gerado um .vcf.
        </p>
      )}
      {mensagem && variante === "app" && (
        <p className={`rounded-xl border p-3 text-sm font-bold ${mensagem.ok ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-red-500/40 bg-red-500/10 text-red-300"}`}>{mensagem.texto}</p>
      )}
    </div>
  );
}
