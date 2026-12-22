import { AtalhoReguaWhatsapp } from "@/components/erp/atalho-regua-whatsapp";
import Link from "next/link";
import { carregarExtratoCliente } from "../actions";
import { ExtratoClienteDetalhe } from "./ui";

export default async function Detalhe({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ historico?: string; mes?: string }>;
}) {
  const [{ id }, filtros] = await Promise.all([params, searchParams]);
  const dados = await carregarExtratoCliente(id, filtros.historico, filtros.mes);
  return <main className="mx-auto max-w-6xl space-y-5 p-4"><Link href="/erp/extrato-clientes" className="font-bold text-blue-800">← Voltar aos extratos</Link>      <AtalhoReguaWhatsapp publico="extratos" />
{dados.cotas.length
    ? <ExtratoClienteDetalhe dados={dados} />
    : <p className="rounded-2xl border bg-white p-5 text-slate-700"><strong>{dados.cliente.nome}</strong> não tem cota ativa. Cotas contempladas e canceladas não entram no extrato.</p>}</main>;
}
