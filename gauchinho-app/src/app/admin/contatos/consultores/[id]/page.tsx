import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";
import { requireStaffAdmin } from "@/lib/auth/require-staff-admin";
import { ehMasterDaEmpresa } from "@/lib/auth/master-empresa";
import { requireCurrentTenantContext } from "@/lib/tenant/context";
import { listarEquipeComercial } from "@/lib/contatos/parceiros";
import { carregarProdutividade } from "@/lib/contatos/produtividade";
import { mesValido } from "@/lib/contatos/produtividade-calculo";
import { mesAtualEmCuiaba } from "@/lib/erp/minhas-comissoes-vendas";

export const dynamic = "force-dynamic";
const brl = (valor: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor);

function Card({ titulo, valor, detalhe }: { titulo: string; valor: string; detalhe?: string }) {
  return <div className="rounded-xl border border-slate-300 bg-white p-4"><p className="text-sm text-slate-600">{titulo}</p><p className="mt-1 text-2xl font-bold text-slate-900">{valor}</p>{detalhe && <p className="mt-1 text-xs text-slate-600">{detalhe}</p>}</div>;
}

export default async function ProdutividadeConsultorPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ mes?: string }> }) {
  await requireStaffAdmin();
  const ctx = await requireCurrentTenantContext();
  if (!ehMasterDaEmpresa(ctx)) notFound();
  const [{ id }, { mes: pedido }] = await Promise.all([params, searchParams]);
  const pessoa = (await listarEquipeComercial(ctx.empresaAtiva.id)).find((p) => p.participanteId === id);
  if (!pessoa) notFound();
  const mes = mesValido(pedido, mesAtualEmCuiaba());
  const dados = await carregarProdutividade(ctx.empresaAtiva.id, pessoa, mes);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/admin/contatos" className="text-sm font-semibold text-blue-500 hover:underline">← Meus contatos</Link>
          <h1 className="mt-2 text-2xl font-bold text-zinc-50">{pessoa.nome}</h1>
          <p className="text-sm text-zinc-300">{pessoa.perfil === "srd" ? "Consultor" : "Parceiro"}{pessoa.ativo ? "" : " · acesso inativo"}</p>
        </div>
        {pessoa.ativo && <Link href={`/app-indicador?visualizar=${pessoa.participanteId}`} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"><Eye className="h-4 w-4" />Ver o app como visualizador</Link>}
      </div>

      <form className="flex flex-wrap items-end gap-2">
        <label className="text-sm text-zinc-300">Mês<input type="month" name="mes" defaultValue={mes} className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900" /></label>
        <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Aplicar</button>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-zinc-50">No mês</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Card titulo="Leads novos" valor={String(dados.leads.novosNoMes)} />
          <Card titulo="Vendas" valor={String(dados.vendasMes.quantidadeVendas)} detalhe={`${brl(dados.vendasMes.valorVendido)} em crédito`} />
          <Card titulo="Comissão prevista" valor={brl(dados.comissoesMes.previsto)} />
          <Card titulo="Comissão paga" valor={brl(dados.comissoesMes.pago)} detalhe={`${brl(dados.comissoesMes.aReceber)} a receber`} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-zinc-50">Desde o início</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Card titulo="Contatos importados" valor={dados.contatos.toLocaleString("pt-BR")} />
          <Card titulo="Leads" valor={String(dados.leads.total)} detalhe={`${dados.leads.fechados} fechados · ${dados.leads.conversao.toLocaleString("pt-BR")}% de conversão`} />
          <Card titulo="Comissão prevista" valor={brl(dados.comissoesTotal.previsto)} detalhe="Inclui os próximos meses" />
          <Card titulo="Comissão paga" valor={brl(dados.comissoesTotal.pago)} detalhe={`${brl(dados.comissoesTotal.aReceber)} a receber`} />
        </div>
      </section>

      <section className="rounded-xl border border-slate-300 bg-white p-4 text-slate-800">
        <h2 className="font-bold text-slate-900">Leads por etapa do funil</h2>
        {dados.leads.porEtapa.length ? <ul className="mt-2 divide-y divide-slate-200">{dados.leads.porEtapa.map((item) => <li key={item.etapa} className="flex justify-between py-2 text-sm"><span>{item.etapa}</span><b>{item.quantidade}</b></li>)}</ul> : <p className="mt-2 text-sm text-slate-600">Nenhum lead ainda.</p>}
      </section>

      <section className="overflow-x-auto rounded-xl border border-slate-300 bg-white text-slate-800">
        <h2 className="p-4 font-bold text-slate-900">Comissões do mês</h2>
        {dados.comissoesDoMes.length ? <table className="w-full min-w-[640px] text-left text-sm"><thead className="bg-slate-100 text-slate-700"><tr><th className="p-3">Cliente</th><th className="p-3">Etapa</th><th className="p-3 text-right">Crédito</th><th className="p-3 text-right">Prevista</th><th className="p-3 text-right">Paga</th></tr></thead><tbody>{dados.comissoesDoMes.map((c) => <tr key={c.id} className="border-t border-slate-200"><td className="p-3">{c.cliente}</td><td className="p-3">{c.etapa}</td><td className="p-3 text-right">{brl(c.credito)}</td><td className="p-3 text-right">{brl(c.previsto)}</td><td className="p-3 text-right">{brl(c.pago)}</td></tr>)}</tbody></table> : <p className="px-4 pb-4 text-sm text-slate-600">Nenhuma comissão neste mês.</p>}
      </section>
    </div>
  );
}
