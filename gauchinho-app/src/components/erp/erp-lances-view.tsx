"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { chaveGrupoFiltro, listarGruposFiltro } from "@/lib/erp/vendas-filtro-grupos";
import { cotaNoFiltroLance, cotaTemNumeroParaLance, lancePendenteNoPainel, lancePodeExecutar, statusCotaNoPainel } from "@/lib/erp/lances-painel";
import { incluiLancePendente } from "@/lib/automacoes/robos/lances-pendentes.mjs";
import { obterHojeCuiaba } from "@/lib/erp/conta-corrente-periodos";
import { embutidoAoUsarTetoNewcon } from "@/lib/erp/teto-lance-livre";
import { CheckCircle2, AlertTriangle, Search, FileText, X, History, Loader2, Info, Ban, Trophy, Download, ChevronLeft, ChevronRight } from "lucide-react";
import {
  enfileirarLancesPendentesAction,
  salvarEstrategiaLanceCompletaAction,
  solicitarNovaOfertaLanceAction,
  alterarStatusCotaLanceAction,
  desmarcarContemplacaoLanceAction,
  confirmarLanceOperacionalAction,
  revogarConfirmacaoLanceOperacionalAction,
  type CotaLanceOperacionalDTO,
  type LancesDashboardStats,
} from "@/app/erp/lances/actions";

interface ErpLancesViewProps {
  empresaId: string;
  initialStats: LancesDashboardStats;
  initialRows: CotaLanceOperacionalDTO[];
  podeSolicitarNovaOferta: boolean;
}

export function ErpLancesView({ initialStats, initialRows, podeSolicitarNovaOferta }: ErpLancesViewProps) {
  // Consumir as props diretamente permite que router.refresh() reflita a
  // estratégia recém-salva, sem manter uma cópia obsoleta no estado local.
  const rows = initialRows;
  const stats = initialStats;
  const [busca, setBusca] = useState("");
  const [filtroAdministradora, setFiltroAdministradora] = useState("");
  const [filtroConsultor, setFiltroConsultor] = useState("");
  const [filtroGrupo, setFiltroGrupo] = useState("");
  const [filtroSituacao, setFiltroSituacao] = useState("");
  const [filtroStatusCota, setFiltroStatusCota] = useState("");
  const [somenteAlteradasHoje, setSomenteAlteradasHoje] = useState(false);
  const [selectedCota, setSelectedCota] = useState<CotaLanceOperacionalDTO | null>(null);
  const [comprovanteIndex, setComprovanteIndex] = useState(0);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState<string | null>(null);
  const [erroStatusCota, setErroStatusCota] = useState<{ id: string; mensagem: string } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [solicitacaoStatus, setSolicitacaoStatus] = useState<string | null>(null);
  const [erroLote, setErroLote] = useState<string | null>(null);
  const [cotaParaDesmarcar, setCotaParaDesmarcar] = useState<CotaLanceOperacionalDTO | null>(null);
  const [erroRecusa, setErroRecusa] = useState<string | null>(null);

  // Estados do Formulário de Lance
  const [formLanceFixo, setFormLanceFixo] = useState(false);
  const [formSegundoFixo, setFormSegundoFixo] = useState(false);
  const [formFidelidade, setFormFidelidade] = useState(false);
  const [formLivre, setFormLivre] = useState(false);
  const [formLivreUsarMaximo, setFormLivreUsarMaximo] = useState(false);
  const [formLivrePercentual, setFormLivrePercentual] = useState<string>("");
  const [formLivreValor, setFormLivreValor] = useState<string>("");

  // Modais de Ação
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmObs, setConfirmObs] = useState("");
  const [isRevokeModalOpen, setIsRevokeModalOpen] = useState(false);
  const [revokeMotivo, setRevokeMotivo] = useState("");

  // Administradoras únicas
  const administradoras = Array.from(new Set(rows.map((r) => r.administradora.nome).filter(Boolean)));
  const consultores = Array.from(
    new Map(rows.map((r) => [r.consultor.id ?? "sem-consultor", r.consultor])).values(),
  ).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  const grupos = listarGruposFiltro(rows.map((cota) => ({
    grupo_id: cota.grupo.id,
    codigo: cota.grupo.codigoGrupo === "—" ? cota.numeroGrupo : cota.grupo.codigoGrupo,
  })));

  // Filtragem em memória
  const formatarDia = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Cuiaba", year: "numeric", month: "2-digit", day: "2-digit" });
  const formatarAlteracao = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Cuiaba", dateStyle: "short", timeStyle: "short" });
  const hoje = obterHojeCuiaba();

  function executarLote(modo: "PENDENTES" | "PRIMEIROS" | "ALTERADOS") {
    const alvos = executaveis.filter(({ cota }) => incluiLancePendente(cota.motivosPendenciaLance, modo));
    if (!alvos.length) return;
    const lista = alvos.map(({ cota }) => `${cota.cliente.nome} · ${cota.numeroGrupo}/${cota.numeroCota}`).join("\n");
    if (!window.confirm(`Enviar ${alvos.length} cota(s) ao Newcon?\n\n${lista}`)) return;
    const revisoes = Object.fromEntries(alvos.map(({ cota, revisao }) => [cota.id, revisao]));
    setErroLote(null);
    setSolicitacaoStatus(null);
    startTransition(async () => {
      const resposta = await enfileirarLancesPendentesAction(modo, undefined, revisoes);
      if (!resposta.ok) {
        setErroLote(resposta.mensagem);
        return;
      }
      setSolicitacaoStatus(resposta.encaminhadas
        ? `${resposta.encaminhadas} cota(s) na fila. Acompanhe em Robôs e Automações.`
        : "Nenhuma nova cota entrou na fila.");
      const avisos = [...resposta.falhas];
      if (resposta.semRobo) avisos.push(`${resposta.semRobo} cota(s) sem um robô único para a conta operacional.`);
      if (avisos.length) setErroLote(avisos.join(" "));
      router.refresh();
    });
  }
  const filteredRows = rows.filter((r) => {
    if (somenteAlteradasHoje && (!r.ultimaAlteracaoEstrategia ||
      formatarDia.format(new Date(r.ultimaAlteracaoEstrategia.em)) !== hoje)) return false;
    if (filtroAdministradora && r.administradora.nome !== filtroAdministradora) return false;
    if (filtroGrupo && chaveGrupoFiltro(r.grupo.id, r.grupo.codigoGrupo === "—" ? r.numeroGrupo : r.grupo.codigoGrupo) !== filtroGrupo) return false;
    if (filtroConsultor && (r.consultor.id ?? "sem-consultor") !== filtroConsultor) return false;
    if (filtroStatusCota && statusCotaNoPainel(r) !== filtroStatusCota) return false;
    if (busca) {
      const term = busca.toLowerCase();
      const match =
        r.cliente.nome.toLowerCase().includes(term) ||
        r.cliente.cpfCnpj?.toLowerCase().includes(term) ||
        r.numeroGrupo.toLowerCase().includes(term) ||
        r.numeroCota?.toLowerCase().includes(term) ||
        r.consultor.nome.toLowerCase().includes(term);
      if (!match) return false;
    }
    return true;
  });

  const somentePendentes = filtroSituacao === "A_EXECUTAR";
  const totalAExecutar = filteredRows.filter(lancePodeExecutar).length;
  const cotasExibidas = filteredRows.filter(cota => cotaNoFiltroLance(cota, filtroSituacao));
  const semNumero = (somentePendentes ? filteredRows : cotasExibidas)
    .filter(cota => lancePendenteNoPainel(cota) && !cotaTemNumeroParaLance(cota.numeroCota)).length;
  const executaveis = cotasExibidas.filter(lancePodeExecutar).map(cota => ({ cota, revisao: cota.revisaoLance }));
  const totalPrimeiros = executaveis.filter(({ cota }) => cota.motivosPendenciaLance.includes("PRIMEIRO")).length;
  const totalAlterados = executaveis.filter(({ cota }) => cota.motivosPendenciaLance.includes("ALTERADO")).length;

  const handleOpenCota = (cota: CotaLanceOperacionalDTO) => {
    setActionError(null);
    setSelectedCota(cota);
    setComprovanteIndex(0);
    setFormLanceFixo(cota.estrategia?.lanceFixoAtivo ?? false);
    setFormSegundoFixo(cota.estrategia?.segundoLanceFixoAtivo ?? false);
    setFormFidelidade(cota.estrategia?.lanceFidelidadeAtivo ?? false);
    setFormLivre(cota.estrategia?.lanceLivreAtivo ?? false);
    const percentualLivre = cota.estrategia?.lanceLivrePercentual;
    setFormLivreUsarMaximo(false);
    setFormLivrePercentual(percentualLivre?.toString() ?? "");
    setFormLivreValor(
      cota.estrategia?.lanceLivreValor?.toString() ??
        (percentualLivre && cota.saldoDevedor > 0 ? ((cota.saldoDevedor * percentualLivre) / 100).toFixed(2) : ""),
    );
  };

  const handleAlterarStatusCota = (cota: CotaLanceOperacionalDTO, status: "contemplada" | "cancelada") => {
    const descricao = status === "contemplada" ? "contemplada" : "cancelada";
    if (!window.confirm(`Marcar a cota ${cota.numeroGrupo}/${cota.numeroCota} como ${descricao}? O lance será inativado.`)) return;

    setStatusUpdating(cota.id);
    setErroStatusCota(null);
    startTransition(async () => {
      try {
        await alterarStatusCotaLanceAction(cota.id, status);
        if (selectedCota?.id === cota.id) setSelectedCota(null);
        router.refresh();
      } catch (error) {
        setErroStatusCota({
          id: cota.id,
          mensagem: error instanceof Error ? error.message : "Não foi possível atualizar o status da cota.",
        });
      } finally {
        setStatusUpdating(null);
      }
    });
  };

  // Cálculo auxiliar de Lance Livre (Percentual <-> Valor)
  const handleLivrePercentualChange = (valStr: string, credito: number) => {
    setFormLivrePercentual(valStr);
    const n = Number(valStr.replace(",", "."));
    if (!isNaN(n) && n > 0 && credito > 0) {
      setFormLivreValor(((credito * n) / 100).toFixed(2));
    }
  };

  const handleLivreValorChange = (valStr: string, credito: number) => {
    setFormLivreValor(valStr);
    const n = Number(valStr.replace(",", "."));
    if (!isNaN(n) && n > 0 && credito > 0) {
      setFormLivrePercentual(((n / credito) * 100).toFixed(2));
    }
  };

  // Sem cadastro de modalidades, o único padrão seguro é Lance Livre.
  // Nunca apresentar modalidades genéricas que não estejam ativas no grupo.
  const modalidadePermitida = (tipo: "LIVRE" | "FIXO" | "SEGUNDO_FIXO" | "FIDELIDADE") => {
    if (!selectedCota) return false;
    const modalidades = selectedCota.grupo.modalidades;
    // Lance Livre é padrão operacional de todos os grupos, mesmo quando o
    // cadastro personalizado só contém as modalidades fixas.
    return tipo === "LIVRE" || modalidades.some((modalidade) => modalidade.tipo === tipo);
  };

  const maxEmbutidoLivre = selectedCota
    ? Math.round(Math.max(
        selectedCota.grupo.lanceEmbutidoPercentual ?? 0,
        selectedCota.grupo.modalidades.find((modalidade) => modalidade.tipo === "LIVRE")?.embutidoMaximo ?? 0,
      ))
    : 0;
  const valorTetoLivre = selectedCota?.grupo.lanceLivreMaximoPercentual && selectedCota.saldoDevedor > 0
    ? (selectedCota.saldoDevedor * selectedCota.grupo.lanceLivreMaximoPercentual) / 100
    : 0;
  const embutidoNoTeto = embutidoAoUsarTetoNewcon(selectedCota?.grupo.lanceLivreMaximoPercentual ?? 0, maxEmbutidoLivre);
  const valorEmbutidoMaximo = selectedCota && embutidoNoTeto > 0
    ? (selectedCota.saldoDevedor * embutidoNoTeto) / 100
    : 0;
  const percentualRecursoProprioTeto = selectedCota?.grupo.lanceLivreMaximoPercentual
    ? Math.max(selectedCota.grupo.lanceLivreMaximoPercentual - embutidoNoTeto, 0)
    : 0;
  const valorRecursoProprioTeto = selectedCota && selectedCota.saldoDevedor > 0
    ? (selectedCota.saldoDevedor * percentualRecursoProprioTeto) / 100
    : 0;

  return (
    <div className="space-y-6">
      {solicitacaoStatus && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">{solicitacaoStatus}</p>}
      {erroLote && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-900">{erroLote}</p>}
      {podeSolicitarNovaOferta && (
        <section className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            aria-pressed={somentePendentes}
            aria-controls="lances-tabela"
            onClick={() => setFiltroSituacao(somentePendentes ? "" : "A_EXECUTAR")}
            className="rounded-lg border border-blue-300 px-3 py-2 text-xs font-bold text-blue-800 aria-pressed:bg-blue-100 dark:border-blue-800 dark:text-blue-200 dark:aria-pressed:bg-blue-950"
          >
            A Executar ({totalAExecutar})
          </button>
          <button type="button" disabled={isPending || executaveis.length === 0} onClick={() => executarLote("PENDENTES")} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
            Executar novos e alterados ({executaveis.length})
          </button>
          <button type="button" disabled={isPending || totalPrimeiros === 0} onClick={() => executarLote("PRIMEIROS")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50">
            Primeiros lances ({totalPrimeiros})
          </button>
          <button type="button" disabled={isPending || totalAlterados === 0} onClick={() => executarLote("ALTERADOS")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50">
            Lances alterados ({totalAlterados})
          </button>
          <p className="basis-full text-xs text-slate-600 dark:text-slate-300">
            {executaveis.length} pronta(s) para envio nos filtros atuais.
            {semNumero > 0 && <span className="ml-1 font-bold text-amber-700">{semNumero} aguardando número oficial.</span>}
          </p>
        </section>
      )}
      {/* ───────────────────────────────────────────────────────────
          1. CARDS DE RESUMO SUPERIOR
      ─────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total de Cotas</span>
          <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{stats.totalCotas}</p>
          <span className="text-[10px] text-slate-500">Cotas da franquia</span>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-2xs dark:border-emerald-900/40 dark:bg-emerald-950/20">
          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider block">Com Lance Ativo</span>
          <p className="mt-1 text-2xl font-black text-emerald-700 dark:text-emerald-300">{stats.comLanceAtivo}</p>
          <span className="text-[10px] text-emerald-600/80">Estratégias vigentes</span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-800/40">
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">Sem estratégia ativa</span>
          <p className="mt-1 text-2xl font-black text-slate-700 dark:text-slate-200">{stats.semEstrategia}</p>
          <span className="text-[10px] text-slate-500">Aguardando definição</span>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 shadow-2xs dark:border-amber-900/40 dark:bg-amber-950/20">
          <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider block">Vencendo em 30d</span>
          <p className="mt-1 text-2xl font-black text-amber-700 dark:text-amber-300">{stats.vencendoTrintaDias}</p>
          <span className="text-[10px] text-amber-600/80">Renovação necessária</span>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 shadow-2xs dark:border-rose-900/40 dark:bg-rose-950/20">
          <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wider block">Vencidos</span>
          <p className="mt-1 text-2xl font-black text-rose-700 dark:text-rose-300">{stats.vencidos}</p>
          <span className="text-[10px] text-rose-600/80">Revisar com cliente</span>
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 shadow-2xs dark:border-indigo-900/40 dark:bg-indigo-950/20">
          <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider block">Contempladas</span>
          <p className="mt-1 text-2xl font-black text-indigo-700 dark:text-indigo-300">{stats.contempladas}</p>
          <span className="text-[10px] text-indigo-600/80">Status canônico</span>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">Canceladas</span>
          <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{stats.canceladas}</p>
        </div>
        {stats.outrosStatus > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">Outros status</span>
            <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{stats.outrosStatus}</p>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────
          2. FILTROS E BUSCA
      ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="relative min-w-[240px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por cliente, documento, grupo, cota ou consultor..."
            className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <select
          value={filtroAdministradora}
          onChange={(e) => setFiltroAdministradora(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="">Todas Administradoras</option>
          {administradoras.map((adm) => (
            <option key={adm} value={adm}>
              {adm}
            </option>
          ))}
        </select>

        <select
          value={filtroGrupo}
          onChange={(event) => setFiltroGrupo(event.target.value)}
          aria-label="Filtrar por grupo"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="">Todos os grupos</option>
          {grupos.map((grupo) => <option key={grupo.id} value={grupo.id}>{grupo.nome}</option>)}
        </select>

        <select
          value={filtroConsultor}
          onChange={(e) => setFiltroConsultor(e.target.value)}
          aria-label="Filtrar por consultor"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="">Todos Consultores</option>
          {consultores.map((consultor) => (
            <option key={consultor.id ?? "sem-consultor"} value={consultor.id ?? "sem-consultor"}>
              {consultor.nome === "—" ? "Sem consultor" : consultor.nome}
            </option>
          ))}
        </select>

        <select
          value={filtroSituacao}
          onChange={(e) => setFiltroSituacao(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="">Todas Situações de Lance</option>
          <option value="A_EXECUTAR">A Executar ({totalAExecutar})</option>
          <option value="SEM_ESTRATEGIA">Sem Estratégia</option>
          <option value="ATIVO">Lance Ativo</option>
          <option value="VENCENDO">Vencendo (&lt;= 30 dias)</option>
          <option value="VENCIDO">Vencido</option>
          <option value="CONFIRMADO">Confirmado em Assembleia</option>
          <option value="INATIVO">Inativo</option>
        </select>

        <label className="flex items-center gap-2 text-xs font-semibold">
          <input type="checkbox" checked={somenteAlteradasHoje} onChange={(event) => setSomenteAlteradasHoje(event.target.checked)} />
          Estratégias alteradas hoje
        </label>
        <select
          value={filtroStatusCota}
          onChange={(e) => setFiltroStatusCota(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="">Todos Status da Cota</option>
          <option value="ativa">Ativa</option>
          <option value="contemplada">Contemplada</option>
          <option value="cancelada">Cancelada</option>
          <option value="quitada">Quitada</option>
        </select>
      </div>

      {/* ───────────────────────────────────────────────────────────
          3. TABELA OPERACIONAL DE TODAS AS COTAS
      ─────────────────────────────────────────────────────────── */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table id="lances-tabela" className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-black uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-850">
              <tr>
                <th className="px-4 py-3">Cliente / Consultor</th>
                <th className="px-4 py-3">Grupo &amp; Cota</th>
                <th className="px-4 py-3">Crédito</th>
                <th className="px-4 py-3">Status Cota</th>
                <th className="px-4 py-3">Estratégia Atual</th>
                <th className="px-4 py-3">Validade / Vencimento</th>
                <th className="px-4 py-3">Situação</th>
                <th className="px-4 py-3">Comprovante</th>
                <th className="px-4 py-3">Confirmação</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {cotasExibidas.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-slate-500">
                    {somentePendentes
                      ? "Nenhuma cota pronta para executar com os filtros selecionados."
                      : "Nenhuma cota encontrada com os filtros selecionados."}
                  </td>
                </tr>
              ) : (
                cotasExibidas.map((cota) => {
                  const est = cota.estrategia;
                  return (
                    <tr
                      key={cota.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                      onClick={() => handleOpenCota(cota)}
                    >
                      <td className="px-4 py-3">
                        <strong className="font-bold text-slate-900 dark:text-white block">{cota.cliente.nome}</strong>
                        <span className="text-[11px] text-slate-400 block">
                          {cota.cliente.cpfCnpj || "Doc não informado"}
                        </span>
                        <span className="text-[10px] text-blue-600 font-medium block">
                          Consultor: {cota.consultor.nome}
                        </span>
                          {cota.ultimaAlteracaoEstrategia && (
                            <span className="mt-1 block text-[10px] font-semibold text-violet-700 dark:text-violet-300">
                              Estratégia alterada em {formatarAlteracao.format(new Date(cota.ultimaAlteracaoEstrategia.em))}
                              {cota.ultimaAlteracaoEstrategia.por ? " · " + cota.ultimaAlteracaoEstrategia.por : ""}
                            </span>
                          )}
                      </td>

                      <td className="px-4 py-3">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {cota.administradora.nome} • {cota.numeroGrupo} / {cota.numeroCota || "S/N"}
                        </span>
                        <span className="text-[10px] text-slate-400 block">{cota.grupo.tipoNome}</span>
                        {somentePendentes && (
                          <span className="mt-1 block text-[10px] font-semibold text-blue-700 dark:text-blue-300">
                            {cota.motivosPendenciaLance.includes("ALTERADO") ? "Lance alterado" : "Primeiro lance"}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                        {cota.valorCredito > 0 ? cota.valorCredito.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "Não informado"}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                            cota.statusCota === "contemplada"
                              ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
                              : cota.statusCota === "cancelada"
                              ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                              : cota.statusCota === "ativa"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {cota.statusCota === "contemplada" ? "CONTEMPLADA" : cota.statusCota === "cancelada" ? "CANCELADA" : cota.statusCota}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        {est ? (
                          <div className="space-y-0.5 text-[11px]">
                            {est.lanceFixoAtivo && (
                              <span className="inline-block mr-1 rounded bg-slate-100 px-1 py-0.2 text-[10px] font-bold text-slate-700">
                                Fixo {est.lanceFixoPercentual ? `${est.lanceFixoPercentual}%` : ""}
                              </span>
                            )}
                            {est.segundoLanceFixoAtivo && (
                              <span className="inline-block mr-1 rounded bg-slate-100 px-1 py-0.2 text-[10px] font-bold text-slate-700">
                                2º Fixo {est.segundoLanceFixoPercentual ? `${est.segundoLanceFixoPercentual}%` : ""}
                              </span>
                            )}
                            {est.lanceFidelidadeAtivo && (
                              <span className="inline-block mr-1 rounded bg-blue-50 px-1 py-0.2 text-[10px] font-bold text-blue-700">
                                Fidelidade
                              </span>
                            )}
                             {est.lanceLivreAtivo && (
                              <span className="inline-block rounded bg-amber-50 px-1 py-0.2 text-[10px] font-bold text-amber-700">
                                Livre {est.lanceLivrePercentual ? `${est.lanceLivrePercentual}%` : ""}
                              </span>
                            )}
                            {(est.protocoloLanceLivre || est.ofertaOrigem === "ROBO_NEWCON") && (
                              <span className="inline-block ml-1 rounded bg-blue-100 px-1 py-0.2 text-[9px] font-extrabold text-blue-800 dark:bg-blue-900/60 dark:text-blue-200">
                                🤖 Robô Newcon
                              </span>
                            )}
                          </div>
                        ) : (
                           <span className="text-[11px] text-slate-400 italic">Sem lance registrado</span>
                        )}
                         <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${est?.ativa && (est.lanceLivreAtivo || est.lanceFixoAtivo || est.segundoLanceFixoAtivo || est.lanceFidelidadeAtivo) ? (est.ultimoLanceOfertadoEm || est.protocoloLanceLivre || est.protocoloLanceFixo || est.protocoloSegundoLanceFixo || est.confirmado ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800") : "bg-slate-100 text-slate-600"}`}>
                           Lance automático: {est?.ativa && (est.lanceLivreAtivo || est.lanceFixoAtivo || est.segundoLanceFixoAtivo || est.lanceFidelidadeAtivo) ? (est.ultimoLanceOfertadoEm || est.protocoloLanceLivre || est.protocoloLanceFixo || est.protocoloSegundoLanceFixo || est.confirmado ? "Executado" : cotaTemNumeroParaLance(cota.numeroCota) ? "Aguardando robô" : "Aguardando número da cota") : "Inativo"}
                         </span>
                      </td>

                      <td className="px-4 py-3">
                        {est?.dataVencimento ? (
                          <div>
                            <span className="font-mono text-slate-700 dark:text-slate-300">
                              {new Date(est.dataVencimento + "T00:00:00").toLocaleDateString("pt-BR")}
                            </span>
                            {cota.diasParaVencimento !== null && (
                              <span
                                className={`block text-[10px] font-bold ${
                                  cota.diasParaVencimento < 0
                                    ? "text-rose-600"
                                    : cota.diasParaVencimento <= 30
                                    ? "text-amber-600"
                                    : "text-slate-400"
                                }`}
                              >
                                {cota.diasParaVencimento < 0
                                  ? "Vencido"
                                  : est?.repetirSeisAssembleias
                                  ? `Válido 6 meses (${cota.diasParaVencimento}d)`
                                  : `Renovar em ${cota.diasParaVencimento}d`}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                            cota.statusCota === "contemplada"
                              ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
                              : cota.statusCota === "cancelada"
                              ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                              : cota.situacaoOperacional === "CONFIRMADO"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                              : cota.situacaoOperacional === "VENCENDO"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                              : cota.situacaoOperacional === "VENCIDO"
                              ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                              : cota.situacaoOperacional === "ATIVO"
                              ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {cota.statusCota === "contemplada"
                            ? "CONTEMPLADA"
                            : cota.statusCota === "cancelada"
                            ? "CANCELADA"
                            : cota.situacaoOperacional === "SEM_ESTRATEGIA"
                            ? "SEM LANCE"
                            : cota.situacaoOperacional}
                        </span>
                      </td>

                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        {est?.comprovantes?.length ? (
                          <button
                            type="button"
                            onClick={() => handleOpenCota(cota)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Ver {est.comprovantes.length > 1 ? `(${est.comprovantes.length})` : ""}
                          </button>
                        ) : est?.comprovanteUrl ? (
                          <a href={est.comprovanteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline">
                            <FileText className="h-3.5 w-3.5" /> Ver
                          </a>
                        ) : (
                          <span className="text-[11px] text-slate-400">Sem arq.</span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {est?.confirmado ? (
                          <div>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              {est.confirmadoPorNome || "Confirmado"}
                            </span>
                            {est.confirmadoEm && (
                              <span className="block text-[9px] text-slate-400">
                                {new Date(est.confirmadoEm).toLocaleDateString("pt-BR")}
                              </span>
                            )}
                            {est.protocoloLanceLivre && (
                              <span className="block text-[9px] font-mono font-bold text-blue-600 dark:text-blue-400">
                                Prot. Livre: #{est.protocoloLanceLivre}
                              </span>
                            )}
                            {est.protocoloLanceFixo && (
                              <span className="block text-[9px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                                Prot. Fixo: #{est.protocoloLanceFixo}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400">Pendente</span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenCota(cota)}
                            className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300"
                          >
                            Detalhes / Lance
                          </button>
                          {cota.contemplada && cota.tipoContemplacao !== "SORTEIO" && cota.statusCota !== "cancelada" && (
                            <button type="button" onClick={() => { setErroRecusa(null); setCotaParaDesmarcar(cota); }}
                              className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-900 hover:bg-amber-100">
                              Desmarcar contemplação
                            </button>
                          )}
                          {!cota.contemplada && cota.statusCota.toLowerCase() !== "cancelada" && (
                            <>
                              <button
                                type="button"
                                disabled={statusUpdating === cota.id}
                                onClick={() => handleAlterarStatusCota(cota, "contemplada")}
                                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300"
                              >
                                <Trophy className="h-3 w-3" /> Contemplada
                              </button>
                              <button
                                type="button"
                                disabled={statusUpdating === cota.id}
                                onClick={() => handleAlterarStatusCota(cota, "cancelada")}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
                              >
                                <Ban className="h-3 w-3" /> Cancelada
                              </button>
                            </>
                          )}
                          {erroStatusCota?.id === cota.id && (
                            <p role="alert" className="max-w-56 text-xs font-semibold text-rose-700 dark:text-rose-300">
                              {erroStatusCota.mensagem}
                            </p>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────
          4. DRAWER / MODAL: DETALHE DA COTA & REGISTRO DE ESTRATÉGIA
      ─────────────────────────────────────────────────────────── */}
      {selectedCota && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 space-y-5 max-h-[92vh] overflow-y-auto">
            {/* CABEÇALHO DO DRAWER */}
            <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {selectedCota.cliente.nome} — Grupo {selectedCota.numeroGrupo} / Cota {selectedCota.numeroCota || "S/N"}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedCota.administradora.nome} • Crédito:{" "}
                  <strong className="font-mono text-slate-800 dark:text-slate-200">
                    {selectedCota.valorCredito > 0 ? selectedCota.valorCredito.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "Não informado"}
                  </strong>
                </p>
              </div>
              <button onClick={() => setSelectedCota(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* PAINEL DE PROTOCOLOS NEWCON (OFERTADOS PELO ROBÔ) */}
            {selectedCota.estrategia &&
              (selectedCota.estrategia.protocoloLanceLivre ||
                selectedCota.estrategia.protocoloLanceFixo ||
                selectedCota.estrategia.protocoloSegundoLanceFixo) && (
                <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50/40 p-4 text-xs dark:border-blue-900/50 dark:from-blue-950/40 dark:to-indigo-950/20">
                  <div className="flex items-center justify-between pb-2 border-b border-blue-200/60 dark:border-blue-900/40 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-[11px]">
                        🤖
                      </span>
                      <div>
                        <h4 className="font-bold text-blue-950 dark:text-blue-100">
                          Oferta Automatizada Newcon (Robô da Franquia)
                        </h4>
                        <p className="text-[10px] text-blue-700/80 dark:text-blue-300/80">
                          Lances submetidos com sucesso no sistema da administradora
                        </p>
                      </div>
                    </div>
                    {selectedCota.estrategia.repetirSeisAssembleias && (
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-black text-blue-800 dark:bg-blue-900/60 dark:text-blue-200">
                        Repetir por 6 Assembleias
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {selectedCota.estrategia.protocoloLanceLivre && (
                      <div className="rounded-lg bg-white/80 p-2.5 border border-blue-100 shadow-2xs dark:bg-slate-900/80 dark:border-blue-900/40">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          Lance Livre
                        </span>
                        <p className="font-mono text-sm font-black text-blue-700 dark:text-blue-300">
                          #{selectedCota.estrategia.protocoloLanceLivre}
                        </p>
                        <span className="text-[10px] text-slate-500">
                          {selectedCota.estrategia.lanceLivrePercentual
                            ? `${selectedCota.estrategia.lanceLivrePercentual}%`
                            : ""}{" "}
                          (Opção: Reduzir Parcela)
                        </span>
                      </div>
                    )}

                    {selectedCota.estrategia.protocoloLanceFixo && (
                      <div className="rounded-lg bg-white/80 p-2.5 border border-blue-100 shadow-2xs dark:bg-slate-900/80 dark:border-blue-900/40">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          Lance Fixo
                        </span>
                        <p className="font-mono text-sm font-black text-indigo-700 dark:text-indigo-300">
                          #{selectedCota.estrategia.protocoloLanceFixo}
                        </p>
                        <span className="text-[10px] text-slate-500">
                          {selectedCota.estrategia.lanceFixoPercentual
                            ? `${selectedCota.estrategia.lanceFixoPercentual}%`
                            : ""}{" "}
                          (Opção: Reduzir Parcela)
                        </span>
                      </div>
                    )}

                    {selectedCota.estrategia.protocoloSegundoLanceFixo && (
                      <div className="rounded-lg bg-white/80 p-2.5 border border-blue-100 shadow-2xs dark:bg-slate-900/80 dark:border-blue-900/40">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          2º Lance Fixo
                        </span>
                        <p className="font-mono text-sm font-black text-purple-700 dark:text-purple-300">
                          #{selectedCota.estrategia.protocoloSegundoLanceFixo}
                        </p>
                        <span className="text-[10px] text-slate-500">
                          {selectedCota.estrategia.segundoLanceFixoPercentual
                            ? `${selectedCota.estrategia.segundoLanceFixoPercentual}%`
                            : ""}{" "}
                          (Opção: Reduzir Parcela)
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 border-t border-blue-200/40 pt-2 dark:border-blue-900/30">
                    <div className="flex flex-wrap items-center gap-3">
                      {selectedCota.estrategia.assembleiaNumero && (
                        <span>
                          Assembleia Referência:{" "}
                          <strong>Nº {selectedCota.estrategia.assembleiaNumero}</strong>
                        </span>
                      )}
                      {selectedCota.estrategia.ultimoLanceOfertadoEm && (
                        <span>
                          Última Oferta:{" "}
                          <strong>
                            {new Date(
                              selectedCota.estrategia.ultimoLanceOfertadoEm
                            ).toLocaleString("pt-BR")}
                          </strong>
                        </span>
                      )}
                    </div>
                    {selectedCota.estrategia.comprovanteUrl && (
                      <a
                        href={selectedCota.estrategia.comprovanteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-blue-700 shadow-2xs transition-colors"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Ver Comprovante Oficial
                      </a>
                    )}
                  </div>
                  {selectedCota.estrategia.comprovantes.length > 0 && (
                    <div className="mt-3 border-t border-blue-200/60 pt-3 dark:border-blue-900/40">
                      <p className="mb-2 text-[10px] font-black uppercase tracking-wider text-blue-900 dark:text-blue-200">
                        Comprovantes individuais por lance ({selectedCota.estrategia.comprovantes.length})
                      </p>
                      {(() => {
                        const comprovantes = selectedCota.estrategia.comprovantes;
                        const indice = Math.min(comprovanteIndex, Math.max(0, comprovantes.length - 1));
                        const comprovante = comprovantes[indice];
                        return comprovante ? (
                          <div className="rounded-lg border border-blue-100 bg-white/80 p-3 dark:border-blue-900/40 dark:bg-slate-900/80">
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <p className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
                                  {comprovante.tipoLance.replace("SEGUNDO_FIXO", "2º FIXO")} · arquivo {indice + 1} de {comprovantes.length}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  {comprovante.protocolo ? `Protocolo #${comprovante.protocolo}` : "Comprovante sem protocolo informado"}
                                </p>
                              </div>
                              <div className="flex items-center gap-1">
                                <button type="button" onClick={() => setComprovanteIndex((valor) => Math.max(0, valor - 1))} disabled={indice === 0} className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40" title="Comprovante anterior"><ChevronLeft className="h-4 w-4" /></button>
                                <button type="button" onClick={() => setComprovanteIndex((valor) => Math.min(comprovantes.length - 1, valor + 1))} disabled={indice === comprovantes.length - 1} className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40" title="Próximo comprovante"><ChevronRight className="h-4 w-4" /></button>
                              </div>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {comprovante.comprovanteUrl ? (
                                <>
                                  <a href={comprovante.comprovanteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-blue-700"><FileText className="h-3 w-3" /> Visualizar arquivo</a>
                                  <a href={comprovante.comprovanteUrl} download={`comprovante-${comprovante.tipoLance.toLowerCase()}-${comprovante.protocolo || indice + 1}.pdf`} className="inline-flex items-center gap-1 rounded-md border border-blue-200 px-2 py-1 text-[10px] font-bold text-blue-700 hover:bg-blue-50"><Download className="h-3 w-3" /> Baixar arquivo</a>
                                </>
                              ) : <span className="text-[10px] font-semibold text-amber-700">Arquivo não encontrado no Storage</span>}
                            </div>
                          </div>
                        ) : null;
                      })()}
                    </div>
                  )}
                </div>
              )}

            {/* PAINEL DE CONTEXTO DO GRUPO (INFORMATIVO OPERACIONAL) */}
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 text-xs text-blue-950 dark:border-blue-900/40 dark:bg-blue-950/20 dark:text-blue-200 flex items-start gap-2">
              <Info className="h-4 w-4 shrink-0 text-blue-600 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold">Regras de Apoio do Grupo:</p>
                  <dl className="my-2 grid gap-2 sm:grid-cols-2">
                    <div>
                      <dt>Média do lance livre · últimos 3 meses</dt>
                      <dd className="font-bold">{selectedCota.grupo.mediaLanceLivre == null ? "Sem dados verificados" :
                        Number(selectedCota.grupo.mediaLanceLivre).toLocaleString("pt-BR", { maximumFractionDigits: 4 }) + "%"}</dd>
                    </div>
                    <div>
                      <dt>Cotas ativas sorteadas na última assembleia</dt>
                      <dd className="font-bold">{selectedCota.grupo.ultimaAssembleia ? (
                        <>{selectedCota.grupo.ultimaAssembleia.cotasSorteadas} · Nº {selectedCota.grupo.ultimaAssembleia.numero}
                          {" · "}{selectedCota.grupo.ultimaAssembleia.data.slice(0, 10).split("-").reverse().join("/")}</>
                      ) : "Sem resultado verificado"}</dd>
                    </div>
                  </dl>
                <p>
                  Lance Embutido:{" "}
                  {selectedCota.grupo.lanceEmbutidoPermitido
                    ? `Permitido até ${selectedCota.grupo.lanceEmbutidoPercentual ?? 0}%`
                    : "Não permitido neste grupo"}
                </p>
                <p className="text-[10px] text-blue-800/80 dark:text-blue-300/80">
                  O registro de lance apoia a estratégia levada à assembleia e NÃO contempla a cota automaticamente.
                </p>
              </div>
            </div>

            {/* ALERTA DE ERRO DE OPERAÇÃO */}
            {actionError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-bold">Atenção ao registrar estratégia:</p>
                  <p>{actionError}</p>
                </div>
              </div>
            )}

            {/* FORMULÁRIO DE ESTRATÉGIA / RENOVAÇÃO */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                  const botao = (e.nativeEvent as SubmitEvent).submitter;
                  const solicitar = botao?.getAttribute("value") === "renovar";
                  if (solicitar && !window.confirm("Salvar a estratégia e autorizar uma nova oferta real para esta cota na próxima execução do robô?")) return;
                  setActionError(null);
                  setSolicitacaoStatus(null);
                  setIsSubmitting(true);
                  try {
                    const fd = new FormData(e.currentTarget);
                    const salva = await salvarEstrategiaLanceCompletaAction(fd);
                    if (!salva.ok) {
                      setActionError(salva.mensagem);
                      return;
                    }
                    const aviso = salva.historicoRegistrado ? "" : " O registro no histórico falhou.";
                    if (solicitar) {
                      const pedido = await solicitarNovaOfertaLanceAction(salva.cotaId, salva.estrategiaAtualizadaEm);
                      if (!pedido.ok) {
                        setActionError("Estratégia salva. " + pedido.mensagem + aviso);
                        router.refresh();
                        return;
                      }
                      setSolicitacaoStatus((pedido.jaNaFila
                        ? "Estratégia salva. Esta cota já tem uma solicitação em andamento."
                        : "Estratégia salva. A nova oferta entrou na fila do robô.") + aviso);
                    } else {
                      setSolicitacaoStatus("Estratégia salva." + aviso);
                    }
                    setSelectedCota(null);
                    router.refresh();
                  } catch {
                    setActionError("Não foi possível confirmar a operação. Atualize a lista para conferir a estratégia antes de tentar novamente.");
                } finally {
                  setIsSubmitting(false);
                }
              }}
              className="space-y-4 text-xs"
            >
              <input type="hidden" name="cota_id" value={selectedCota.id} />

              <div className="grid gap-3 sm:grid-cols-2">
                {/* Data do Lance */}
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300">Data do lance</label>
                  <input
                    type="date"
                    name="data_lance"
                    defaultValue={selectedCota.estrategia?.dataLance || obterHojeCuiaba()}
                    required
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                {/* Validade / Vencimento */}
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300">
                    Validade do lance (preenchida após execução do robô)
                  </label>
                  <input
                    type="date"
                    name="data_vencimento"
                    defaultValue={selectedCota.estrategia?.dataVencimento || ""}
                    readOnly={Boolean(selectedCota.estrategia?.dataVencimento)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    A validade é registrada após a confirmação do Newcon. A rotina comum respeita essa data.
                    Para antecipar, use “Salvar e solicitar nova oferta”. Para incluir vencidos em lote, use “Executar todas”.
                  </p>
                </div>
              </div>

              {/* MODALIDADES DE LANCE */}
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <span className="font-bold text-slate-800 dark:text-slate-200 block">
                  Modalidades Habilitadas para a Assembleia:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    ...(selectedCota.grupo.modalidades.some((modalidade) => modalidade.tipo === "LIVRE")
                      ? []
                      : [{ tipo: "LIVRE" as const, percentual: null, embutidoMaximo: selectedCota.grupo.lanceEmbutidoPercentual ?? 0, nome: "Lance Livre" }]),
                    ...selectedCota.grupo.modalidades,
                  ].map((modalidade, index) => (
                    <span key={`${modalidade.tipo}-${index}`} className="rounded-full bg-white px-2 py-1 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                      {modalidade.nome} · embutido até {modalidade.embutidoMaximo}%
                    </span>
                  ))}
                </div>

                {/* 1. Lance Fixo */}
                {modalidadePermitida("FIXO") && <div className="space-y-2 border-b pb-2.5 dark:border-slate-700">
                  <label className="flex items-center gap-2 font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      name="lance_fixo_ativo"
                      checked={formLanceFixo}
                      onChange={(e) => setFormLanceFixo(e.target.checked)}
                      disabled={selectedCota.grupo.modalidades.length > 0 && !selectedCota.grupo.modalidades.some((m) => m.tipo === "FIXO")}
                      className="h-4 w-4 rounded text-blue-600"
                    />
                    <span>Lance Fixo {selectedCota.grupo.lanceFixoPercentual ? `(${selectedCota.grupo.lanceFixoPercentual}%)` : ""}</span>
                  </label>
                  {formLanceFixo && (
                    <div className="grid grid-cols-2 gap-2 pl-6">
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        Percentual total do lance (%)
                        <input
                          name="lance_fixo_percentual"
                          readOnly={selectedCota.grupo.lanceFixoPercentual != null}
                          placeholder="Ex.: 25"
                          defaultValue={selectedCota.grupo.lanceFixoPercentual ?? selectedCota.estrategia?.lanceFixoPercentual ?? ""}
                          className="mt-1 w-full rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                        />
                      </label>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        Lance embutido usado (%)
                        <input
                          name="lance_fixo_embutido_percentual"
                          placeholder={`Máximo: ${selectedCota.grupo.modalidades.find((m) => m.tipo === "FIXO")?.embutidoMaximo ?? selectedCota.grupo.lanceEmbutidoPercentual ?? 0}%`}
                          defaultValue={selectedCota.estrategia?.lanceFixoEmbutidoPercentual ?? ""}
                          max={selectedCota.grupo.modalidades.find((m) => m.tipo === "FIXO")?.embutidoMaximo ?? selectedCota.grupo.lanceEmbutidoPercentual ?? undefined}
                          className="mt-1 w-full rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                        />
                      </label>
                      <input
                        name="lance_fixo_valor"
                        aria-label="Valor total do lance fixo em reais, opcional"
                        placeholder="Valor total R$ (opcional)"
                        defaultValue={selectedCota.estrategia?.lanceFixoValor ?? ""}
                        className="rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                  )}
                </div>}

                {/* 2. Segundo Lance Fixo */}
                {modalidadePermitida("SEGUNDO_FIXO") && <div className="space-y-2 border-b pb-2.5 dark:border-slate-700">
                  <label className="flex items-center gap-2 font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      name="segundo_lance_fixo_ativo"
                      checked={formSegundoFixo}
                      onChange={(e) => setFormSegundoFixo(e.target.checked)}
                      disabled={selectedCota.grupo.modalidades.length > 0 && !selectedCota.grupo.modalidades.some((m) => m.tipo === "SEGUNDO_FIXO")}
                      className="h-4 w-4 rounded text-blue-600"
                    />
                    <span>2º Lance Fixo {selectedCota.grupo.segundoLanceFixoPercentual ? `(${selectedCota.grupo.segundoLanceFixoPercentual}%)` : ""}</span>
                  </label>
                  {formSegundoFixo && (
                    <div className="grid grid-cols-2 gap-2 pl-6">
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        Percentual total do 2º lance (%)
                        <input
                          name="segundo_lance_fixo_percentual"
                          readOnly={selectedCota.grupo.segundoLanceFixoPercentual != null}
                          placeholder="Ex.: 50"
                          defaultValue={selectedCota.grupo.segundoLanceFixoPercentual ?? selectedCota.estrategia?.segundoLanceFixoPercentual ?? ""}
                          className="mt-1 w-full rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                        />
                      </label>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        Lance embutido usado (%)
                        <input
                          name="segundo_lance_fixo_embutido_percentual"
                          placeholder={`Máximo: ${selectedCota.grupo.modalidades.find((m) => m.tipo === "SEGUNDO_FIXO")?.embutidoMaximo ?? selectedCota.grupo.lanceEmbutidoPercentual ?? 0}%`}
                          defaultValue={selectedCota.estrategia?.segundoLanceFixoEmbutidoPercentual ?? ""}
                          max={selectedCota.grupo.modalidades.find((m) => m.tipo === "SEGUNDO_FIXO")?.embutidoMaximo ?? selectedCota.grupo.lanceEmbutidoPercentual ?? undefined}
                          className="mt-1 w-full rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                        />
                      </label>
                      <input
                        name="segundo_lance_fixo_valor"
                        aria-label="Valor total do segundo lance fixo em reais, opcional"
                        placeholder="Valor total R$ (opcional)"
                        defaultValue={selectedCota.estrategia?.segundoLanceFixoValor ?? ""}
                        className="rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                  )}
                </div>}

                {/* 3. Lance Fidelidade */}
                {modalidadePermitida("FIDELIDADE") && <div className="space-y-2 border-b pb-2.5 dark:border-slate-700">
                  <label className="flex items-center gap-2 font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      name="lance_fidelidade_ativo"
                      checked={formFidelidade}
                      onChange={(e) => setFormFidelidade(e.target.checked)}
                        disabled={selectedCota.grupo.modalidades.length > 0 && !selectedCota.grupo.modalidades.some((m) => m.tipo === "FIDELIDADE")}
                      className="h-4 w-4 rounded text-blue-600"
                    />
                    <span>Lance Fidelidade</span>
                  </label>
                  {formFidelidade && (
                    <div className="space-y-2 pl-6">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          name="lance_fidelidade_percentual"
                          placeholder="% Fidelidade"
                          defaultValue={selectedCota.estrategia?.lanceFidelidadePercentual ?? ""}
                          className="rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                        />
                        <input
                          name="lance_fidelidade_valor"
                          placeholder="Valor R$"
                          defaultValue={selectedCota.estrategia?.lanceFidelidadeValor ?? ""}
                          className="rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                        />
                      </div>
                      <input
                        name="lance_fidelidade_observacao"
                        placeholder="Observação da administradora para fidelidade"
                        defaultValue={selectedCota.estrategia?.lanceFidelidadeObservacao ?? ""}
                        className="w-full rounded-lg border border-slate-300 p-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                  )}
                </div>}

                {/* 4. Lance Livre com Cálculo Auxiliar */}
                {modalidadePermitida("LIVRE") && <div className="space-y-2 border-b pb-2.5 dark:border-slate-700">
                  <label className="flex items-center gap-2 font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      name="lance_livre_ativo"
                      checked={formLivre}
                      onChange={(e) => setFormLivre(e.target.checked)}
                      className="h-4 w-4 rounded text-blue-600"
                    />
                    <span>Lance Livre</span>
                  </label>
                  {formLivre && (
                    <div className="space-y-1.5 pl-6">
                      {selectedCota.grupo.lanceLivreMaximoPercentual ? (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-[11px] text-amber-900">
                          <div className="font-black">Teto da cota confirmado pelo Newcon</div>
                          <div className="mt-0.5 font-mono">
                            {selectedCota.grupo.lanceLivreMaximoPercentual.toFixed(4)}% = {valorTetoLivre.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                          </div>
                          <div className="mt-1 font-mono">
                            Recurso próprio: {percentualRecursoProprioTeto.toFixed(4)}% = {valorRecursoProprioTeto.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                          </div>
                          <div className="text-[10px]">
                            Embutido para este teto: {embutidoNoTeto.toLocaleString("pt-BR", { maximumFractionDigits: 4 })}% = {valorEmbutidoMaximo.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                          </div>
                          <label className="mt-2 flex items-center gap-2 font-bold">
                            <input
                              type="checkbox"
                              name="lance_livre_usar_maximo"
                              checked={formLivreUsarMaximo}
                              onChange={(e) => setFormLivreUsarMaximo(e.target.checked)}
                              className="h-4 w-4 rounded text-blue-600"
                            />
                            Usar o teto do Newcon e o embutido permitido
                          </label>
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-500">
                          Teto da cota ainda não conferido no Newcon.
                          {selectedCota.grupo.lanceLivreReferenciaHistorica != null &&
                            ` Referência histórica: ${selectedCota.grupo.lanceLivreReferenciaHistorica.toFixed(4).replace(".", ",")}%.`}
                        </p>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] text-slate-500 font-bold">Percentual total do lance livre (%)</span>
                            </div>
                          <input
                            name="lance_livre_percentual"
                            value={formLivreUsarMaximo ? selectedCota.grupo.lanceLivreMaximoPercentual?.toFixed(4) ?? "" : formLivrePercentual}
                            readOnly={formLivreUsarMaximo}
                            onChange={(e) =>
                              handleLivrePercentualChange(e.target.value, selectedCota.saldoDevedor)
                            }
                            placeholder="Ex.: 26"
                            className="w-full rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold">Valor total do lance livre (R$)</span>
                          <input
                            name="lance_livre_valor"
                            value={formLivreUsarMaximo ? valorTetoLivre.toFixed(2) : formLivreValor}
                            readOnly={formLivreUsarMaximo}
                            onChange={(e) =>
                              handleLivreValorChange(e.target.value, selectedCota.saldoDevedor)
                            }
                            placeholder="Opcional se informar o percentual"
                            className="w-full rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                          />
                          <span className="text-[10px] text-slate-500">
                            Base do cálculo: saldo devedor {selectedCota.saldoDevedor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                          </span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-[10px] text-slate-500 font-bold">Lance embutido usado nesta cota (%)</span>
                          <input
                            name="lance_livre_embutido_percentual"
                            defaultValue={selectedCota.estrategia?.lanceLivreEmbutidoPercentual ?? ""}
                            placeholder={`Máximo permitido: ${selectedCota.grupo.modalidades.find((m) => m.tipo === "LIVRE")?.embutidoMaximo ?? selectedCota.grupo.lanceEmbutidoPercentual ?? 0}%`}
                            max={selectedCota.grupo.modalidades.find((m) => m.tipo === "LIVRE")?.embutidoMaximo ?? selectedCota.grupo.lanceEmbutidoPercentual ?? undefined}
                            className="w-full rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                          />
                          {selectedCota.grupo.lanceLivreMaximoPercentual && (
                            <span className="text-[10px] text-slate-500">
                              Para este teto fixo, o robô usará também o máximo de embutido permitido.
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>}

                {/* 5. Lance Embutido & Recursos Próprios */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Lance Embutido (%)
                    </label>
                    <input
                      name="lance_embutido_percentual"
                      placeholder="Ex: 20"
                      defaultValue={selectedCota.estrategia?.lanceEmbutidoPercentual ?? ""}
                      className="w-full rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Recurso Próprio (R$)
                    </label>
                    <input
                      name="recurso_proprio_valor"
                      placeholder="Ex: 15000.00"
                      defaultValue={selectedCota.estrategia?.recursoProprioValor ?? ""}
                      className="w-full rounded-lg border border-slate-300 p-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* UPLOAD DE COMPROVANTE */}
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Comprovante do Lance (PDF, JPG, PNG):
                </label>
                <input
                  type="file"
                  name="comprovante_file"
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  className="w-full rounded-lg border border-slate-300 p-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                />
                {selectedCota.estrategia?.comprovanteUrl && (
                  <p className="mt-1 text-[11px] text-slate-500 flex items-center gap-1">
                    <FileText className="h-3 w-3 text-blue-600" />
                    Arquivo atual:{" "}
                    <a
                      href={selectedCota.estrategia.comprovanteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline font-bold"
                    >
                      {selectedCota.estrategia.comprovanteNome || "Ver Comprovante"}
                    </a>
                  </p>
                )}
              </div>

              {/* MOTIVO DA RENOVAÇÃO / OBSERVAÇÕES */}
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300">Observações Operacionais</label>
                <textarea
                  name="observacoes"
                  rows={2}
                  defaultValue={selectedCota.estrategia?.observacoes || ""}
                  placeholder="Informações adicionais para a assembleia..."
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                />
              </div>

              {/* BOTÕES DE SALVAR */}
              <div className="flex justify-end gap-2 border-t pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedCota(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-100"
                >
                  Fechar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Salvando...</span>
                    </>
                  ) : (
                    "Salvar estratégia"
                  )}
                </button>
                {podeSolicitarNovaOferta && selectedCota.numeroCota && !selectedCota.contemplada &&
                  !["cancelada", "contemplada"].includes(selectedCota.statusCota) && (
                    <button type="submit" value="renovar" disabled={isSubmitting}
                      className="rounded-xl border border-blue-600 px-4 py-2 font-bold text-blue-700 hover:bg-blue-50 disabled:opacity-50">
                      Salvar e solicitar nova oferta
                    </button>
                )}
              </div>
            </form>

            {/* ───────────────────────────────────────────────────────────
                CONFIRMAÇÃO OPERACIONAL DO LANCE (AUDITADO)
            ─────────────────────────────────────────────────────────── */}
            {selectedCota.estrategia && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Confirmação Operacional de Lance</h4>
                    <p className="text-[11px] text-slate-500">
                      Registre formalmente a participação efetiva desta cota na assembleia.
                    </p>
                  </div>

                  {selectedCota.estrategia.confirmado ? (
                    <button
                      type="button"
                      onClick={() => setIsRevokeModalOpen(true)}
                      className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 border border-rose-200 hover:bg-rose-100"
                    >
                      Revogar Confirmação
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsConfirmModalOpen(true)}
                      className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Confirmar Lance Realizado
                    </button>
                  )}
                </div>

                {selectedCota.estrategia.confirmado && (
                  <div className="rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-900 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200">
                    <p className="font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Lance confirmado por: {selectedCota.estrategia.confirmadoPorNome}
                    </p>
                    {selectedCota.estrategia.confirmadoEm && (
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                        Em: {new Date(selectedCota.estrategia.confirmadoEm).toLocaleString("pt-BR")}
                      </p>
                    )}
                    {selectedCota.estrategia.confirmadoObservacao && (
                      <p className="mt-1 text-[11px] italic">&quot;{selectedCota.estrategia.confirmadoObservacao}&quot;</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ───────────────────────────────────────────────────────────
                HISTÓRICO DE ESTRATÉGIAS PRESERVADO
            ─────────────────────────────────────────────────────────── */}
            {selectedCota.historico.length > 0 && (
              <div className="border-t pt-3 dark:border-slate-800 space-y-2">
                <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-xs">
                  <History className="h-3.5 w-3.5 text-slate-500" />
                  Histórico de Renovações e Lances ({selectedCota.historico.length})
                </h4>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {selectedCota.historico.map((h) => (
                    <div
                      key={h.id}
                      className="rounded-lg border border-slate-100 bg-slate-50 p-2 text-[11px] dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div className="flex items-center justify-between text-slate-500 font-mono text-[10px]">
                        <span>{new Date(h.createdAt).toLocaleString("pt-BR")}</span>
                        <span>{h.motivo || "Atualização"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────
          MODAL: CONFIRMAR LANCE
      ─────────────────────────────────────────────────────────── */}
      {isConfirmModalOpen && selectedCota && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900 space-y-3 text-xs">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Confirmar Lance em Assembleia</h4>
            <p className="text-slate-600 dark:text-slate-300">
              Confirme que o lance desta cota foi formalmente registrado e submetido para a assembleia.
            </p>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300">Observação Opcional</label>
              <textarea
                value={confirmObs}
                onChange={(e) => setConfirmObs(e.target.value)}
                placeholder="Ex: Registrado no sistema da administradora às 14:00"
                rows={2}
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsConfirmModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={async () => {
                  try {
                    setIsSubmitting(true);
                    await confirmarLanceOperacionalAction(selectedCota.id, confirmObs);
                    setIsConfirmModalOpen(false);
                    setSelectedCota(null);
                    router.refresh();
                  } catch (err: any) {
                    alert(err?.message || "Erro ao confirmar lance operacional.");
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Confirmando...</span>
                  </>
                ) : (
                  "Confirmar"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────
          MODAL: REVOGAR CONFIRMAÇÃO
      ─────────────────────────────────────────────────────────── */}
      {cotaParaDesmarcar && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 p-4">
          <form className="w-full max-w-md space-y-4 rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900"
            onSubmit={(event) => {
              event.preventDefault();
              const data = String(new FormData(event.currentTarget).get("data_assembleia") ?? "");
              setErroRecusa(null);
              startTransition(async () => {
                try {
                  await desmarcarContemplacaoLanceAction(cotaParaDesmarcar.id, data);
                  setCotaParaDesmarcar(null);
                  setSolicitacaoStatus("Recusa registrada. A cota voltou a ficar ativa.");
                  router.refresh();
                } catch (error) {
                  setErroRecusa(error instanceof Error ? error.message : "Não foi possível desmarcar a contemplação.");
                }
              });
            }}>
            <h4 className="font-bold">Desmarcar contemplação</h4>
            <p className="text-sm">Registre que o lance da cota {cotaParaDesmarcar.numeroGrupo}/{cotaParaDesmarcar.numeroCota} não foi pago. A cota volta a ficar ativa e poderá receber uma nova oferta.</p>
            <label className="block text-sm font-semibold">
              Data da assembleia da contemplação
              <input type="date" name="data_assembleia" required readOnly={Boolean(cotaParaDesmarcar.dataContemplacao)}
                defaultValue={cotaParaDesmarcar.dataContemplacao ?? ""}
                className="mt-1 block w-full rounded-lg border border-slate-300 p-2 dark:bg-slate-800" />
            </label>
            {erroRecusa && <p role="alert" className="text-sm text-rose-700">{erroRecusa}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" disabled={isPending} onClick={() => setCotaParaDesmarcar(null)} className="rounded-lg border px-3 py-2 text-sm">Voltar</button>
              <button type="submit" disabled={isPending} className="rounded-lg bg-amber-700 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">{isPending ? "Registrando…" : "Confirmar recusa"}</button>
            </div>
          </form>
        </div>
      )}

      {isRevokeModalOpen && selectedCota && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900 space-y-3 text-xs">
            <h4 className="text-sm font-bold text-rose-600">Revogar Confirmação de Lance</h4>
            <p className="text-slate-600 dark:text-slate-300">
              Informe o motivo da correção para registrar formalmente na auditoria.
            </p>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300">Motivo da Revogação *</label>
              <textarea
                value={revokeMotivo}
                onChange={(e) => setRevokeMotivo(e.target.value)}
                placeholder="Ex: Cota não participou desta assembleia / Erro de lançamento"
                rows={2}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsRevokeModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!revokeMotivo.trim() || isSubmitting}
                onClick={async () => {
                  try {
                    setIsSubmitting(true);
                    await revogarConfirmacaoLanceOperacionalAction(selectedCota.id, revokeMotivo);
                    setIsRevokeModalOpen(false);
                    setSelectedCota(null);
                    router.refresh();
                  } catch (err: any) {
                    alert(err?.message || "Erro ao revogar confirmação de lance.");
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Revogando...</span>
                  </>
                ) : (
                  "Revogar"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
