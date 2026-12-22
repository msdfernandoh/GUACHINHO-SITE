"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { listarClientesParaDownload } from "./actions";

const SIMULTANEOS = 3;

async function baixarPdf(clienteId: string, mes: string) {
  for (let tentativa = 1; ; tentativa++) {
    try {
      const resposta = await fetch(`/api/erp/extrato-clientes/${clienteId}/pdf?historico=todos&mes=${mes}&baixar=1`);
      // Sessão expirada redireciona para o login e responde HTML com status 200.
      if (!resposta.ok || !resposta.headers.get("content-type")?.includes("application/pdf")) throw new Error("PDF indisponível");
      const nome = resposta.headers.get("content-disposition")?.match(/filename="([^"]+)"/)?.[1] ?? `cliente-${mes.split("-").reverse().join("-")}.pdf`;
      return { nome, conteudo: await resposta.arrayBuffer() };
    } catch (erro) {
      if (tentativa === 2) throw erro;
    }
  }
}

export function BaixarTodos({ total, busca, mes, mesNome, somenteReajustes, consultor }: {
  total: number; busca: string; mes: string; mesNome: string; somenteReajustes: boolean; consultor: string;
}) {
  const [progresso, setProgresso] = useState<{ feitos: number; total: number } | null>(null);
  const [aviso, setAviso] = useState<{ erro: boolean; texto: string } | null>(null);

  async function baixar() {
    setAviso(null);
    setProgresso({ feitos: 0, total });
    try {
      const clientes = await listarClientesParaDownload(busca, mes, somenteReajustes, consultor);
      setProgresso({ feitos: 0, total: clientes.length });
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      const falhas: string[] = [];
      const fila = [...clientes];
      await Promise.all(Array.from({ length: SIMULTANEOS }, async () => {
        for (let cliente = fila.shift(); cliente; cliente = fila.shift()) {
          try {
            const { nome, conteudo } = await baixarPdf(cliente.id, mes);
            // Homônimos têm o mesmo nome de arquivo; o id evita que um substitua o outro.
            zip.file(zip.file(nome) ? nome.replace(/\.pdf$/, `-${cliente.id.slice(0, 8)}.pdf`) : nome, conteudo);
          } catch {
            falhas.push(cliente.nome);
          }
          setProgresso((p) => p && { ...p, feitos: p.feitos + 1 });
        }
      }));
      const gerados = clientes.length - falhas.length;
      if (!gerados) throw new Error("Nenhum PDF foi gerado. Atualize a página e tente novamente.");
      const url = URL.createObjectURL(await zip.generateAsync({ type: "blob" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `clientes-${mes.split("-").reverse().join("-")}.zip`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setAviso(falhas.length
        ? { erro: true, texto: `${gerados} de ${clientes.length} PDFs baixados. Não foi possível gerar: ${falhas.join(", ")}.` }
        : { erro: false, texto: `${gerados} ${gerados === 1 ? "PDF baixado" : "PDFs baixados"} em um arquivo ZIP.` });
    } catch (erro) {
      setAviso({ erro: true, texto: erro instanceof Error ? erro.message : "Não foi possível baixar os extratos." });
    } finally {
      setProgresso(null);
    }
  }

  return (
    <div className="flex max-w-md flex-col gap-1 sm:items-end">
      <button onClick={baixar} disabled={!!progresso} title={`Baixar os PDFs de ${mesNome} de todos os clientes do filtro`}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-800 px-5 py-3 font-bold text-white hover:bg-blue-900 disabled:opacity-70">
        {progresso ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
        {progresso ? `Gerando ${progresso.feitos} de ${progresso.total}` : `Baixar todos (${total})`}
      </button>
      <p role="status" className={`text-xs ${aviso?.erro ? "text-red-700" : "text-slate-500"}`}>
        {progresso ? "Mantenha esta página aberta até o fim." : aviso?.texto ?? `PDFs de ${mesNome} em um arquivo ZIP`}
      </p>
    </div>
  );
}
