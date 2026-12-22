import Link from "next/link";

export function FaixaVisualizador({ nome, participanteId }: { nome: string; participanteId: string }) {
  return (
    <div role="status" className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm font-bold" style={{ background: "#7c2d12", color: "#ffffff" }}>
      <span>Visualizando o app de {nome} · somente leitura</span>
      <Link href={`/admin/contatos/consultores/${participanteId}`} className="underline" style={{ color: "#ffffff" }}>Sair da visualização</Link>
    </div>
  );
}
