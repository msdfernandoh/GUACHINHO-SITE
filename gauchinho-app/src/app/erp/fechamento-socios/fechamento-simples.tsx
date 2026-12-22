"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowDownCircle, ArrowUpCircle, ChevronDown, Landmark, ListChecks, PiggyBank, Scale, Users } from "lucide-react";
import { calcularFechamentoSimples, contasQuePodemFaltar, type ModoDivisao } from "@/lib/gestao/fechamento-simples";
import type { PainelFechamento } from "./actions";

const brl = (valor: number) => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const nomeMes = (mes: string) =>
  new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(new Date(`${mes}-02T12:00:00`));
const mesCurto = (mes: string) =>
  new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(new Date(`${mes}-02T12:00:00`)).replace(".", "");

const MODOS: Record<ModoDivisao, { titulo: string; explica: string }> = {
  metade: {
    titulo: "Meio a meio",
    explica: "Tudo o que sobrou no mês é dividido em duas partes iguais.",
  },
  comissao: {
    titulo: "Cada um com sua comissão",
    explica: "Cada sócio fica com a comissão das próprias vendas. As contas da empresa e o que sobra são divididos meio a meio.",
  },
};

export function FechamentoSimplesPainel({ dados }: { dados: PainelFechamento }) {
  const calculo = useMemo(() => {
    try {
      return calcularFechamentoSimples(dados.simples);
    } catch {
      return null;
    }
  }, [dados.simples]);
  const [modo, setModo] = useState<ModoDivisao>("metade");
  const [mesEscolhido, setMesEscolhido] = useState<string | null>(null);

  if (!calculo || !calculo.meses.length) return null;

  const mes = calculo.meses.find((item) => item.mes === mesEscolhido) ?? calculo.meses[calculo.meses.length - 1];
  const maior = Math.max(...calculo.meses.map((item) => Math.abs(item.sobrou)), 1);
  const vencidas = dados.contasAbertas.filter((conta) => conta.vencimento <= dados.hoje);
  const valorVencidas = vencidas.reduce((soma, conta) => soma + conta.valor, 0);
  const acerto = calculo.acerto[modo];
  const despesasMes = dados.despesasSimples[mes.mes] ?? [];
  const indiceMes = calculo.meses.findIndex((item) => item.mes === mes.mes);
  const mesAnterior = indiceMes > 0 ? calculo.meses[indiceMes - 1].mes : null;
  const faltando = mesAnterior ? contasQuePodemFaltar(dados.despesasSimples[mesAnterior] ?? [], despesasMes) : [];
  const totalLista = despesasMes.reduce((soma, item) => soma + item.valor, 0);

  return (
    <section className="rounded-3xl border-2 border-emerald-200 bg-gradient-to-b from-emerald-50 to-white p-5 shadow-sm md:p-7" aria-labelledby="fechamento-simples-titulo">
      <p className="text-xs font-black uppercase tracking-widest text-emerald-700">Fechamento do mês, bem explicado</p>
      <h2 id="fechamento-simples-titulo" className="mt-1 text-2xl font-black text-slate-950 md:text-3xl">
        Entrou, saiu, sobrou. Quanto é de cada um?
      </h2>

      {vencidas.length > 0 && (
        <aside role="alert" className="mt-4 flex gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-amber-900">
          <AlertTriangle className="h-6 w-6 shrink-0" />
          <div>
            <p className="font-black">Ainda faltam {vencidas.length} conta(s) vencida(s) sem baixa ({brl(valorVencidas)}).</p>
            <p className="text-sm">Enquanto elas não forem pagas ou canceladas, o fechamento pode estar maior do que a realidade.</p>
            <Link href="/erp/contas-pagar" className="mt-1 inline-block text-sm font-bold underline">Dar baixa em Contas a pagar</Link>
          </div>
        </aside>
      )}

      <div className="mt-4 rounded-2xl border-2 border-violet-200 bg-violet-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 font-black text-violet-900"><Landmark className="h-5 w-5" />Cofre dos impostos</p>
          <p className="text-sm text-violet-900">Saldo guardado hoje: <span className={`text-2xl font-black ${dados.impostos.saldo < 0 ? "text-red-700" : "text-violet-800"}`}>{brl(dados.impostos.saldo)}</span></p>
        </div>
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
          <div className="rounded-xl bg-white p-3"><p className="text-xs text-slate-600">Guardado dos repasses</p><p className="text-lg font-black text-slate-900">{brl(dados.impostos.retido)}</p></div>
          <div className="rounded-xl bg-white p-3"><p className="text-xs text-slate-600">Já pago em guias ({dados.impostos.guias.length})</p><p className="text-lg font-black text-red-700">− {brl(dados.impostos.pago)}</p></div>
          <div className="rounded-xl bg-white p-3"><p className="text-xs text-slate-600">Guias lançadas para pagar</p><p className="text-lg font-black text-slate-900">{brl(dados.impostos.aPagarLancado)}</p></div>
        </div>
        {dados.impostos.aPagarLancado > dados.impostos.saldo && (
          <p className="mt-2 text-sm font-bold text-red-700">Atenção: as guias lançadas passam o que está guardado. Faltam {brl(dados.impostos.aPagarLancado - dados.impostos.saldo)}.</p>
        )}
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer font-bold text-violet-800">Ver guias pagas</summary>
          <ul className="mt-1 divide-y divide-violet-100">
            {dados.impostos.guias.map((guia) => (
              <li key={guia.id} className="flex justify-between gap-3 py-1">
                <span>{guia.descricao} · vencimento {guia.vencimento.slice(8, 10)}/{guia.vencimento.slice(5, 7)} · pago {guia.pagoEm.slice(8, 10)}/{guia.pagoEm.slice(5, 7)}</span>
                <span className="font-bold">{brl(guia.valor)}</span>
              </li>
            ))}
          </ul>
        </details>
        <p className="mt-2 text-xs text-violet-900">Este dinheiro fica na conta da empresa e não entra na divisão entre os sócios. Lance a guia do mês em Contas a pagar, marcando que sai da reserva de impostos.</p>
      </div>

      <div className="mt-5">
        <p className="text-sm font-bold text-slate-700">1. Escolha o mês</p>
        <div className="mt-2 flex flex-wrap gap-2" role="tablist" aria-label="Mês do fechamento">
          {calculo.meses.map((item) => (
            <button
              key={item.mes}
              type="button"
              role="tab"
              aria-selected={item.mes === mes.mes}
              onClick={() => setMesEscolhido(item.mes)}
              className={`rounded-full border-2 px-4 py-1.5 text-sm font-black capitalize transition ${
                item.mes === mes.mes
                  ? "border-slate-900 bg-slate-900 text-white"
                  : item.negativo
                    ? "border-red-200 bg-white text-red-700 hover:border-red-400"
                    : "border-emerald-200 bg-white text-emerald-800 hover:border-emerald-400"
              }`}
            >
              {mesCurto(item.mes)} {item.mes.slice(2, 4)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border-2 border-emerald-200 bg-white p-5">
          <div className="flex items-center gap-2 text-emerald-700"><ArrowDownCircle className="h-6 w-6" /><span className="font-black">Entrou</span></div>
          <p className="mt-2 text-3xl font-black text-emerald-700">{brl(mes.entrou)}</p>
          <p className="mt-1 text-xs text-slate-600">Repasses da Racon e outras receitas que caíram na conta da empresa.</p>
        </div>
        <div className="rounded-2xl border-2 border-red-200 bg-white p-5">
          <div className="flex items-center gap-2 text-red-700"><ArrowUpCircle className="h-6 w-6" /><span className="font-black">Saiu</span></div>
          <p className="mt-2 text-3xl font-black text-red-700">{brl(mes.saiu)}</p>
          <p className="mt-1 text-xs text-slate-600">
            {brl(mes.saiuEmpresa)} pagos pela empresa
            {mes.pagoBolso > 0 && <> + {brl(mes.pagoBolso)} pagos do bolso dos sócios</>}.
          </p>
        </div>
        <div className={`rounded-2xl border-2 p-5 ${mes.negativo ? "border-red-300 bg-red-50" : "border-sky-200 bg-sky-50"}`}>
          <div className={`flex items-center gap-2 ${mes.negativo ? "text-red-700" : "text-sky-800"}`}><PiggyBank className="h-6 w-6" /><span className="font-black">{mes.negativo ? "Faltou" : "Sobrou"}</span></div>
          <p className={`mt-2 text-3xl font-black ${mes.negativo ? "text-red-700" : "text-sky-800"}`}>{brl(Math.abs(mes.sobrou))}</p>
          <p className="mt-1 text-xs text-slate-600">{nomeMes(mes.mes).replace(/^./, (letra) => letra.toUpperCase())}: entrou menos saiu.</p>
        </div>
      </div>

      <details open className="group mt-4 rounded-2xl border-2 border-slate-200 bg-white p-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-black text-slate-900">
          <span className="flex items-center gap-2"><ListChecks className="h-5 w-5 text-slate-600" />Contas lançadas em {nomeMes(mes.mes)} ({despesasMes.length}) · {brl(totalLista)}</span>
          <ChevronDown className="h-5 w-5 transition group-open:rotate-180" />
        </summary>
        {faltando.length > 0 && (
          <div className="mt-3 rounded-xl border-2 border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <p className="font-black">Pode estar faltando lançar ({faltando.length}):</p>
            <p className="text-xs">Estas contas apareceram em {nomeMes(mesAnterior!)} e ainda não apareceram neste mês.</p>
            <ul className="mt-1 flex flex-wrap gap-1.5">
              {faltando.map((item) => (
                <li key={`${item.fornecedor}-${item.descricao}`} className="rounded-full bg-white px-3 py-1 text-xs font-bold">
                  {item.fornecedor || item.descricao} <span className="font-normal">(mês passado {brl(item.valor)})</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {despesasMes.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">Nenhuma conta paga neste mês.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {despesasMes.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">{item.descricao}</p>
                  <p className="text-xs text-slate-500">
                    {item.data.slice(8, 10)}/{item.data.slice(5, 7)} · {item.fornecedor || "sem fornecedor"} · {item.centro}
                    {item.imposto && <span className="ml-1 rounded bg-violet-100 px-1.5 font-bold text-violet-700">imposto</span>}
                    {item.quemPagou !== "Empresa" && <span className="ml-1 rounded bg-amber-100 px-1.5 font-bold text-amber-800">{item.quemPagou}</span>}
                  </p>
                </div>
                <span className="shrink-0 font-black text-slate-900">{brl(item.valor)}</span>
              </li>
            ))}
          </ul>
        )}
        <Link href="/erp/contas-pagar" className="mt-2 inline-block text-sm font-bold text-indigo-700 underline">Lançar uma conta que falta</Link>
      </details>

      <div className="mt-6">
        <p className="text-sm font-bold text-slate-700">2. Escolha como dividir</p>
        <div className="mt-2 inline-flex flex-wrap rounded-2xl border-2 border-slate-200 bg-white p-1" role="radiogroup" aria-label="Forma de divisão">
          {(Object.keys(MODOS) as ModoDivisao[]).map((chave) => (
            <button
              key={chave}
              type="button"
              role="radio"
              aria-checked={modo === chave}
              onClick={() => setModo(chave)}
              className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-black transition ${modo === chave ? "bg-indigo-600 text-white" : "text-slate-700 hover:bg-slate-100"}`}
            >
              {chave === "metade" ? <Scale className="h-4 w-4" /> : <Users className="h-4 w-4" />}
              {MODOS[chave].titulo}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-slate-600">{MODOS[modo].explica}</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {mes.partes[modo].map((parte) => (
            <div key={parte.id} className="rounded-2xl border-2 border-indigo-100 bg-white p-4">
              <p className="text-sm font-bold text-slate-600">No mês, {parte.nome} fica com</p>
              <p className={`text-2xl font-black ${parte.valor < 0 ? "text-red-700" : "text-indigo-700"}`}>{brl(parte.valor)}</p>
              {parte.valor < 0 && <p className="text-xs text-red-700">Valor negativo: nesse mês ele(a) ajuda a cobrir o que faltou.</p>}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm font-bold text-slate-700">3. Como foi cada mês</p>
        <ul className="mt-2 space-y-1.5">
          {calculo.meses.map((item) => (
            <li key={item.mes}>
              <button type="button" onClick={() => setMesEscolhido(item.mes)} className="grid w-full grid-cols-[5.5rem_1fr_8rem] items-center gap-2 text-left text-sm">
                <span className="font-bold capitalize text-slate-700">{mesCurto(item.mes)} {item.mes.slice(0, 4)}</span>
                <span className="h-4 rounded-full bg-slate-100">
                  <span
                    className={`block h-4 rounded-full ${item.negativo ? "bg-red-400" : "bg-emerald-400"}`}
                    style={{ width: `${Math.max(2, (Math.abs(item.sobrou) / maior) * 100)}%` }}
                  />
                </span>
                <span className={`text-right font-black ${item.negativo ? "text-red-700" : "text-emerald-700"}`}>{brl(item.sobrou)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-slate-600">
          Total: entrou {brl(calculo.totais.entrou)}, saiu {brl(calculo.totais.saiu)}, sobrou {brl(calculo.totais.sobrou)}.
          {calculo.totais.mesesNegativos > 0 && <> {calculo.totais.mesesNegativos} mês(es) ficaram no vermelho ({brl(calculo.totais.perdaMesesNegativos)}) e já estão descontados.</>}
        </p>
      </div>

      <div className="mt-6 rounded-2xl border-2 border-slate-900 bg-white p-5">
        <p className="text-sm font-bold text-slate-700">4. Quanto cada um tem para receber hoje ({MODOS[modo].titulo.toLowerCase()})</p>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          {acerto.map((socio) => (
            <div key={socio.id} className="rounded-xl bg-slate-50 p-4">
              <p className="text-lg font-black text-slate-950">{socio.nome}</p>
              <dl className="mt-2 space-y-1 text-sm">
                <Linha rotulo="Sua parte de todos os meses" valor={socio.parteDosMeses} />
                <Linha rotulo="Guardado para impostos e consultores" valor={-socio.parteDasReservas} />
                {socio.devolverBolso > 0 && <Linha rotulo="Devolver o que pagou do bolso" valor={socio.devolverBolso} />}
                {socio.jaRetirou > 0 && <Linha rotulo="Já retirou da empresa" valor={-socio.jaRetirou} />}
              </dl>
              <p className="mt-3 flex items-baseline justify-between border-t-2 border-slate-200 pt-2">
                <span className="font-black">Tem para receber</span>
                <span className={`text-2xl font-black ${socio.aReceber < 0 ? "text-red-700" : "text-emerald-700"}`}>{brl(socio.aReceber)}</span>
              </p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-600">
          Guardado antes de dividir: {brl(calculo.reservas.impostos)} para impostos e {brl(calculo.reservas.consultores)} de comissões de consultores.
          Somando os dois sócios dá {brl(calculo.totalAReceber)}, nas duas formas de divisão.
          {dados.bancoEmpresa && <> Na conta da empresa há {brl(dados.bancoEmpresa.saldoSistema)}.</>}
        </p>
      </div>
    </section>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: number }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-slate-600">{rotulo}</dt>
      <dd className={`font-bold ${valor < 0 ? "text-red-700" : "text-slate-900"}`}>{valor < 0 ? `− ${brl(-valor)}` : brl(valor)}</dd>
    </div>
  );
}
