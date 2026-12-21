"use client";

import { Colaboradores } from "./colaboradores";
import { Leads } from "./leads";
import type { LeadPortal } from "@/lib/contempladas/repo";
import type { Colaboracao, Colaborador } from "@/lib/contempladas/acesso";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  atualizarUsuarioAction,
  removerCotasParceiroAction,
  cadastrarUsuarioAction,
  decidirExclusaoAction,
  decidirReservaAction,
  decidirSolicitacaoAction,
  editarMembroAction,
  salvarMeusDadosAction,
  solicitarExclusaoAction,
  gerarConviteAction,
  permissaoEnvioAction,
  salvarPerfilAction,
  statusCotaAction, ocultarComissaoMembroAction } from "@/app/(landing-contempladas)/contempladas/actions";
import type { ConfigContempladas, CotaPortal, OrigemContempladas } from "@/lib/contempladas/repo";
import type { Acrescimo } from "@/lib/contempladas/motor";
import { ConfigEditor } from "./config-editor";
import { Comissoes } from "./comissoes";
import type { Comissao } from "@/lib/contempladas/repo";
import { brl, btnOuro, btnSec, Card, inputCls, MoneyInput, PixInput, Sair, TelInput, mascaraPix, mascaraTelefone, type TipoPix } from "./ui";

type Reserva = { id: string; tipo: "PRE" | "PIX"; nome: string; telefone: string; cotaIds: string[]; expiraEm: string | null; criadaEm: string; valorPix: number | null; comprovanteUrl: string | null };
type Proposta = { numero: number; cliente: string | null; vendedor: string | null; credito: number; entrada: number; desconto: number; rentabilidade: number; vendida: boolean; criadaEm: string };
import type { MembroPortal as Membro } from "@/lib/contempladas/acesso";
type Dados = { nome: string; email: string; telefone: string | null; administradora: string | null; cidade: string | null; empresa: string | null; cnpj: string | null; cpf: string | null };
type UsuarioErp = { id: string; nome: string; email: string; perfil: string; contempladas_pode_enviar: boolean };
const TIPO_TXT: Record<string, string> = {
  ADMINISTRA: "Vai cadastrar cotas para revenda",
  ADMINISTRA_E_REVENDE: "Vai revender e cadastrar cotas",
  REVENDE: "Vai apenas vender",
};
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const dataHora = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

type Aba = "leads" | "colaboradores" | "comissoes" | "reservas" | "cotas" | "propostas" | "equipe" | "config" | "meu";

function SeletorValor({ valor, onChange, rotuloPct = "% do crédito" }: { valor: Acrescimo; onChange: (v: Acrescimo) => void; rotuloPct?: string }) {
  return (
    <div className="grid grid-cols-[auto_1fr] gap-2">
      <select className={`${inputCls} !w-36`} value={valor.tipo} onChange={(e) => onChange({ ...valor, tipo: e.target.value as Acrescimo["tipo"] })}>
        <option value="FIXO">R$ fixo</option>
        <option value="PERCENTUAL">{rotuloPct}</option>
      </select>
      {valor.tipo === "FIXO" ? (
        <MoneyInput value={valor.valor} onChange={(v) => onChange({ ...valor, valor: v })} />
      ) : (
        <div className="flex items-center rounded-xl border border-slate-300 bg-white">
          <input className="w-full rounded-xl bg-transparent px-3 py-2.5 text-right outline-none" type="number" step="0.01" min={0} value={valor.valor || ""} placeholder="0,00" onChange={(e) => onChange({ ...valor, valor: Number(e.target.value) })} />
          <span className="pr-3 text-sm font-semibold text-slate-500">%</span>
        </div>
      )}
    </div>
  );
}

export function Painel(props: {
  papel: "DONO" | "GERENTE" | "VENDEDOR";
  adicional: Acrescimo;
  telefone: string | null;
  logoUrl: string | null;
  reservas: Reserva[];
  cotas: CotaPortal[];
  origens: OrigemContempladas[];
  config: ConfigContempladas | null;
  stats: { simulacoes: number; preReservas: number; reservasPix: number; vendidas: number };
  propostas: Proposta[];
  equipe: Membro[];
  usuariosErp: UsuarioErp[];
  vendas: { total: number; noMes: number; creditoTotal: number } | null;
  dados: Dados;
  configsAdmins: { authUserId: string; nome: string; cfg: ConfigContempladas }[];
  comissoes: Comissao[];
  authUserId: string;
  origem: "ERP" | "PORTAL";
  colaboradores: Colaborador[];
  colaboracao: Colaboracao | null;
  ocultarComissao: boolean;
  leads: LeadPortal[];
  responsaveis: { authUserId: string; nome: string }[];
}) {
  const router = useRouter();
  const gerencia = props.papel !== "VENDEDOR";
  const [aba, setAba] = useState<Aba>(gerencia ? "reservas" : "propostas");
  const [busca, setBusca] = useState("");
  const [pend, start] = useTransition();
  const cfg = props.config;
  const [editando, setEditando] = useState<{
    id: string; nome: string; email: string; telefone: string; senha: string; papel: "GERENTE" | "VENDEDOR" | "COLABORADOR";
    responsavelAuthId: string; percentual: string;
    administradora: string; cidade: string; empresa: string; cnpj: string; cpf: string;
    pixTipo: string; pixChave: string; pixFavorecido: string;
  } | null>(null);
  const [dados, setDados] = useState({
    nome: props.dados.nome,
    email: props.dados.email,
    telefone: mascaraTelefone(props.dados.telefone ?? ""),
    senha: "",
    administradora: props.dados.administradora ?? "",
    cidade: props.dados.cidade ?? "",
    empresa: props.dados.empresa ?? "",
    cnpj: mascaraPix("CNPJ", props.dados.cnpj ?? ""),
    cpf: mascaraPix("CPF", props.dados.cpf ?? ""),
  });
  const [adicional, setAdicional] = useState(props.adicional);
  const [tel, setTel] = useState(mascaraTelefone(props.telefone ?? ""));
  const [aviso, setAviso] = useState<string | null>(null);
  const [novo, setNovo] = useState({ nome: "", email: "", telefone: "", senha: "", papel: "VENDEDOR" as "GERENTE" | "VENDEDOR" });
  const [convite, setConvite] = useState<string | null>(null);
  const porId = new Map(props.cotas.map((c) => [c.id, c]));
  const [filtroCota, setFiltroCota] = useState<"DISPONIVEL" | "RESERVADA" | "VENDIDA" | "TODAS">("DISPONIVEL");
  const [filtroOrigem, setFiltroOrigem] = useState("");
  const cotasDaOrigem = filtroOrigem
    ? props.cotas.filter((c) => (c.origem_sigla ?? "-") === filtroOrigem)
    : props.cotas;
  const nomesOrigens = new Map(props.origens.map((origem) => [origem.sigla, origem.nome]));
  const aPagar = props.comissoes.filter((c) => c.status === "PENDENTE" && (props.papel === "DONO" || c.donoAuthId === props.authUserId)).length;
  const aReceber = props.comissoes.filter((c) => c.status === "PAGO" && c.revendaAuthId === props.authUserId).length;
  // Dono aprova todos; o administrador de cotas aprova as revendas.
  const pendentes = props.equipe.filter((m) => m.status === "PENDENTE" && (props.papel === "DONO" || m.papel === "VENDEDOR"));
  const pedidos = props.cotas.filter((c) => c.exclusao_solicitada_em && c.status !== "INATIVA");
  const agir = (fn: () => Promise<unknown>, ok?: string) =>
    start(async () => {
      try {
        await fn();
        if (ok) setAviso(ok);
        router.refresh();
      } catch (e) {
        setAviso(`⚠️ ${e instanceof Error ? e.message : "Erro"}`);
      }
    });

  const vendidas = props.propostas.filter((p) => p.vendida);
  const somaVendida = vendidas.reduce((s, p) => s + p.rentabilidade, 0);
  const somaAberta = props.propostas.filter((p) => !p.vendida).reduce((s, p) => s + p.rentabilidade, 0);

  const abas: [Aba, string][] = gerencia
    ? [["reservas", `Reservas (${props.reservas.length})`], ["cotas", "Cotas"], ["propostas", "Propostas"], ["leads", `Leads${props.leads.some((l) => l.status === "NOVO") ? ` (${props.leads.filter((l) => l.status === "NOVO").length} novos)` : ""}`], ["comissoes", `Comissões${aPagar ? ` (${aPagar})` : ""}`], ["equipe", pendentes.length ? `Usuários (${pendentes.length} novos)` : "Usuários"], [ "config", props.papel === "DONO" ? "Configurar" : "Minha unidade"], ["meu", "Meu perfil"]]
    : [["propostas", "Minhas propostas"], ["comissoes", `Comissões${aReceber ? ` (${aReceber})` : ""}`], ["meu", "Meu perfil"]];
  // Quem não é colaborador pode cadastrar os próprios colaboradores.
  if (!props.colaboracao) abas.splice(abas.length - 1, 0, ["colaboradores", `Colaboradores${props.colaboradores.length ? ` (${props.colaboradores.length})` : ""}`]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(gerencia
          ? [["Simulações", props.stats.simulacoes], ["Pré-reservas", props.stats.preReservas], ["PIX a conferir", props.stats.reservasPix], ["Vendidas no mês", `${props.vendas?.noMes ?? 0} de ${props.vendas?.total ?? 0}`]]
          : [["Propostas", props.propostas.length], ["Vendidas", vendidas.length], ["Comissões recebidas", brl(somaVendida)], ["Em aberto", brl(somaAberta)]]
        ).map(([l, v]) => (
          <Card key={l as string} className="!p-3"><p className="text-xl font-black text-[#0047bb]">{v}</p><p className="text-[11px] uppercase text-slate-500">{l}</p></Card>
        ))}
      </div>

      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (busca) router.push(`/contempladas/p/${busca.replace(/\D/g, "")}`); }}>
        <input className={inputCls} inputMode="numeric" placeholder="Nº da proposta para reimprimir" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <button className={btnOuro}>Abrir</button>
      </form>

      <div className="flex gap-1 overflow-x-auto">
        {abas.map(([k, l]) => (
          <button key={k} onClick={() => { setAba(k); setAviso(null); }} className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold ${aba === k ? "bg-[#0047bb] text-white" : "bg-slate-50"}`}>{l}</button>
        ))}
        <span className="ml-auto self-center pl-2"><Sair /></span>
      </div>
      {aviso && <p className="text-sm">{aviso}</p>}

      {aba === "reservas" && gerencia && (
        <div className="space-y-2">
          {!props.reservas.length && <Card className="text-center text-slate-500">Nenhuma reserva ativa.</Card>}
          {props.reservas.map((r) => {
            const cs = r.cotaIds.map((id) => porId.get(id)).filter(Boolean) as CotaPortal[];
            return (
              <Card key={r.id} className={r.tipo === "PIX" ? "border-emerald-300" : ""}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase text-[#0047bb]">{r.tipo === "PIX" ? "Em análise · PIX enviado, cota bloqueada" : "Pré-reserva"}</p>
                    <p className="font-bold">{r.nome}</p>
                    <a className="text-sm text-emerald-700 underline" href={`https://wa.me/55${r.telefone}`} target="_blank" rel="noreferrer">{r.telefone}</a>
                  </div>
                  {r.expiraEm && <p className="text-right text-xs text-slate-500">expira<br />{new Date(r.expiraEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</p>}
                </div>
                <p className="mt-2 text-sm">{cs.map((c) => `${c.codigo} ${brl(c.credito)}`).join(" + ")}</p>
                {r.valorPix != null && <p className="text-sm">PIX esperado: <b>{brl(r.valorPix)}</b></p>}
                {r.comprovanteUrl && <a className="mt-1 inline-block text-sm text-[#0047bb] underline" href={r.comprovanteUrl} target="_blank" rel="noreferrer">Ver comprovante</a>}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button disabled={pend} className="rounded-xl bg-emerald-500 py-3 font-bold text-white" onClick={() => agir(() => decidirReservaAction(r.id, "VENDIDA"))}>✔ Vendida</button>
                  <button disabled={pend} className="rounded-xl border border-slate-300 py-3 font-semibold" onClick={() => agir(() => decidirReservaAction(r.id, "CANCELAR"))}>{r.tipo === "PIX" ? "Liberar" : "Remover"}</button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {aba === "cotas" && gerencia && (
        <div className="space-y-3">
          <a href="/contempladas/importar" className={`${btnOuro} block text-center`}>+ Incluir cotas</a>

          {props.papel === "DONO" && pedidos.length > 0 && (
            <Card className="space-y-2 border-amber-300 bg-amber-50">
              <p className="font-bold text-amber-900">Pedidos de exclusão ({pedidos.length})</p>
              {pedidos.map((c) => (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-sm">
                  <span><b>{c.codigo}</b> · {brl(c.credito)} · {c.dono_nome ?? "—"}<span className="block text-xs text-slate-500">Pedido por {c.exclusao_solicitada_por} em {dataHora(c.exclusao_solicitada_em)}{c.exclusao_motivo ? ` · “${c.exclusao_motivo}”` : ""}</span></span>
                  <span className="flex gap-2">
                    <button className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white" disabled={pend} onClick={() => agir(async () => { const r = await decidirExclusaoAction(c.id, true); if (!r.ok) throw new Error(r.erro); })}>Aprovar exclusão</button>
                    <button className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold" disabled={pend} onClick={() => agir(async () => { const r = await decidirExclusaoAction(c.id, false); if (!r.ok) throw new Error(r.erro); })}>Recusar</button>
                  </span>
                </div>
              ))}
            </Card>
          )}

          {props.origens.length > 0 && (
            <label className="block max-w-xs text-sm font-semibold">Origem
              <select className={inputCls} value={filtroOrigem} onChange={(e) => setFiltroOrigem(e.target.value)}>
                <option value="">Todas as origens</option>
                <option value="-">Sem origem</option>
                {props.origens.map((origem) => <option key={origem.sigla} value={origem.sigla}>{origem.sigla} · {origem.nome}</option>)}
              </select>
            </label>
          )}
          <div className="flex flex-wrap gap-1">
            {([["DISPONIVEL", "Disponíveis"], ["RESERVADA", "Em análise"], ["VENDIDA", "Vendidas"], ["TODAS", "Todas"]] as const).map(([k, l]) => (
              <button key={k} onClick={() => setFiltroCota(k)} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${filtroCota === k ? "bg-[#0a2a66] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>
                {l} ({k === "TODAS" ? cotasDaOrigem.length : cotasDaOrigem.filter((c) => c.status === k).length})
              </button>
            ))}
          </div>

          {cotasDaOrigem.filter((c) => filtroCota === "TODAS" || c.status === filtroCota).map((c) => (
            <Card key={c.id} className="!p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{c.tipo === "automovel" ? "🚗" : "🏠"}</span>
                  <div>
                    <p className="text-lg font-black text-[#0a2a66]">{brl(c.credito)}</p>
                    <p className="text-xs text-slate-500">{c.codigo} · <span className="capitalize">{c.administradora}</span> · {c.tipo === "automovel" ? "Veículo" : "Imóvel"}{c.dono_nome ? ` · Unidade ${c.dono_nome}` : ""}</p>
                    {c.origem_sigla && (
                      <p className="mt-1 text-xs text-slate-600">Origem <b>{c.origem_sigla}</b>{nomesOrigens.get(c.origem_sigla) ? ` · ${nomesOrigens.get(c.origem_sigla)}` : ""}</p>
                    )}
                  </div>
                </div>
                <span className={`rounded-lg px-2 py-1 text-xs font-bold ${c.status === "VENDIDA" ? "bg-slate-200 text-slate-700" : c.status === "RESERVADA" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
                  {c.status === "RESERVADA" ? "EM ANÁLISE" : c.status === "VENDIDA" ? "VENDIDA" : "DISPONÍVEL"}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4 lg:grid-cols-7">
                {[
                  ["Entrada", brl(c.entrada)],
                  ["Entrada administradora", brl(c.entrada_original)],
                  ["Ágio", brl(c.entrada_acrescimo)],
                  ["Parcela", brl(c.parcela)],
                  ["Prazo", `${c.prazo} meses`],
                  ["Saldo devedor", brl(c.saldo_devedor)],
                  ["1º vencimento", c.vencimento_mes ? MESES[c.vencimento_mes - 1] : "—"],
                  ["Comissão", brl(c.comissao_parceiro)],
                  ["Pré-reservas", String(c.preReservas)],
                ].map(([l, v]) => (
                  <div key={l}><dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{l}</dt><dd className="font-semibold text-slate-800">{v}</dd></div>
                ))}
              </dl>

              {c.status === "VENDIDA" && (
                <div className="mt-3 grid gap-2 rounded-xl bg-slate-50 p-3 text-sm sm:grid-cols-3">
                  <p><span className="block text-[11px] font-semibold uppercase text-slate-400">Revenda</span><b>{c.vendedor_nome ?? "—"}</b></p>
                  <p><span className="block text-[11px] font-semibold uppercase text-slate-400">Administrador / unidade</span><b>{c.dono_nome ?? "—"}</b>{c.vendida_por_nome && c.vendida_por_nome !== c.dono_nome ? <span className="block text-xs text-slate-500">marcada por {c.vendida_por_nome}</span> : null}</p>
                  <p><span className="block text-[11px] font-semibold uppercase text-slate-400">Data e hora</span><b>{dataHora(c.vendida_em)}</b></p>
                </div>
              )}
              {c.exclusao_solicitada_em && <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">Exclusão pedida em {dataHora(c.exclusao_solicitada_em)}, aguardando o dono do portal.</p>}

              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {c.status !== "VENDIDA" && <button disabled={pend} className="rounded-lg bg-emerald-600 px-4 py-2 font-bold text-white" onClick={() => agir(() => statusCotaAction(c.id, "VENDIDA"))}>✔ Marcar vendida</button>}
                {c.status !== "DISPONIVEL" && <button disabled={pend} className="rounded-lg bg-slate-100 px-4 py-2 font-semibold" onClick={() => agir(() => statusCotaAction(c.id, "DISPONIVEL"))}>{c.status === "VENDIDA" ? "Desfazer venda" : "Liberar"}</button>}
                {props.papel === "DONO" ? (
                  <button disabled={pend} className="rounded-lg bg-red-100 px-4 py-2 font-semibold text-red-700" onClick={() => { if (confirm(`Excluir ${c.codigo} do portal?`)) agir(() => statusCotaAction(c.id, "INATIVA")); }}>Excluir</button>
                ) : !c.exclusao_solicitada_em && (
                  <button disabled={pend} className="rounded-lg bg-slate-100 px-4 py-2 font-semibold text-slate-700"
                    onClick={() => { const m = prompt("Motivo da exclusão (vai para o dono do portal):"); if (m !== null) agir(async () => { const r = await solicitarExclusaoAction(c.id, m); if (!r.ok) throw new Error(r.erro); }, "✅ Pedido de exclusão enviado."); }}>Solicitar exclusão</button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {props.colaboracao && (
        <p className="rounded-xl bg-blue-50 p-3 text-sm text-slate-700">Você é colaborador de <b>{props.colaboracao.responsavelNome}</b>. A comissão que aparece nas cotas já é a sua parte ({props.colaboracao.percentual.toLocaleString("pt-BR")}%). Seu ágio fica em <b>Meu perfil</b>.</p>
      )}
      {aba === "leads" && gerencia && <Leads itens={props.leads} dono={props.papel === "DONO"} />}
      {aba === "colaboradores" && !props.colaboracao && (
        <Colaboradores itens={props.colaboradores} dono={props.papel === "DONO"} responsaveis={props.responsaveis} authUserId={props.authUserId} />
      )}
      {aba === "comissoes" && <Comissoes itens={props.comissoes} authUserId={props.authUserId} dono={props.papel === "DONO"} volumeVendido={props.vendas?.creditoTotal ?? null} />}

      {aba === "propostas" && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500">A rentabilidade aparece só aqui, nunca na proposta do cliente.</p>
          {!props.propostas.length && <Card className="text-center text-slate-500">Nenhuma proposta ainda.</Card>}
          {props.propostas.map((p) => (
            <a key={p.numero} href={`/contempladas/p/${p.numero}`} className="block">
              <Card className="!p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold">nº {p.numero} · {brl(p.credito)}</p>
                    <p className="text-xs text-slate-500">
                      {p.cliente ?? "sem nome"}{gerencia && p.vendedor ? ` · ${p.vendedor}` : ""} · entrada {brl(p.entrada)}{p.desconto > 0 ? ` (desc. ${brl(p.desconto)})` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-700">{brl(p.rentabilidade)}</p>
                    <p className={`text-[11px] font-bold ${p.vendida ? "text-emerald-700" : "text-slate-500"}`}>{p.vendida ? "VENDIDA" : "em aberto"}</p>
                  </div>
                </div>
              </Card>
            </a>
          ))}
        </div>
      )}

      {aba === "meu" && (
        <Card className="mb-3">
          <form className="space-y-3" onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await salvarMeusDadosAction(dados);
              setAviso(r.ok ? "✅ Seus dados foram atualizados." : `⚠️ ${r.erro}`);
              if (r.ok) { setDados({ ...dados, senha: "" }); router.refresh(); }
            });
          }}>
            <p className="font-semibold">Meus dados</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Nome completo<input className={inputCls} value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} /></label>
              <label className="text-xs font-semibold text-slate-600">E-mail de login
                <input className={inputCls} type="email" value={dados.email} disabled={props.origem === "ERP"} onChange={(e) => setDados({ ...dados, email: e.target.value })} />
                {props.origem === "ERP" && <span className="font-normal text-slate-400">Usuário do ERP: o e-mail é alterado no ERP.</span>}
              </label>
              <label className="text-xs font-semibold text-slate-600">Nova senha (deixe em branco para manter)<input className={inputCls} type="password" minLength={8} value={dados.senha} onChange={(e) => setDados({ ...dados, senha: e.target.value })} /></label>
              <label className="text-xs font-semibold text-slate-600">CPF<input className={inputCls} inputMode="numeric" value={dados.cpf} onChange={(e) => setDados({ ...dados, cpf: mascaraPix("CPF", e.target.value) })} /></label>
              <label className="text-xs font-semibold text-slate-600">Nome da empresa<input className={inputCls} value={dados.empresa} onChange={(e) => setDados({ ...dados, empresa: e.target.value })} /></label>
              <label className="text-xs font-semibold text-slate-600">CNPJ<input className={inputCls} inputMode="numeric" value={dados.cnpj} onChange={(e) => setDados({ ...dados, cnpj: mascaraPix("CNPJ", e.target.value) })} /></label>
              <label className="text-xs font-semibold text-slate-600">Administradora<input className={inputCls} value={dados.administradora} onChange={(e) => setDados({ ...dados, administradora: e.target.value })} /></label>
              <label className="text-xs font-semibold text-slate-600">Cidade<input className={inputCls} value={dados.cidade} onChange={(e) => setDados({ ...dados, cidade: e.target.value })} /></label>
            </div>
            <button className={`${btnOuro} w-full`} disabled={pend}>Salvar meus dados</button>
          </form>
        </Card>
      )}

      {aba === "meu" && (
        <Card>
          <form className="space-y-3" onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            fd.set("adicional_tipo", adicional.tipo);
            fd.set("adicional_valor", String(adicional.valor));
            agir(async () => { const r = await salvarPerfilAction(fd); if (!r.ok) throw new Error(r.erro); }, "✅ Perfil salvo.");
          }}>
            <div>
              <p className="font-semibold">Logomarca na proposta</p>
              <p className="mb-2 text-xs text-slate-500">Aparece no topo das propostas que você gerar. PNG, JPG ou WEBP até 2 MB.</p>
              {props.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={props.logoUrl} alt="Logo atual" className="mb-2 h-16 rounded-lg bg-white p-2 object-contain" />
              )}
              <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className={inputCls} />
              {props.logoUrl && <label className="mt-1 flex items-center gap-2 text-xs"><input type="checkbox" name="remover_logo" value="1" /> remover logo atual</label>}
            </div>
            <div>
              <p className="font-semibold">Seu WhatsApp</p>
              <p className="mb-1 text-xs text-slate-500">Sai na proposta, embaixo da sua assinatura.</p>
              <TelInput name="telefone" value={tel} onChange={setTel} />
            </div>
            <div>
              <p className="font-semibold">Adicional fixo na entrada</p>
              <p className="mb-1 text-xs text-slate-500">Entra sozinho em toda proposta que você gerar logado e soma na sua rentabilidade. O cliente vê só a entrada total.</p>
              <SeletorValor valor={adicional} onChange={setAdicional} />
            </div>
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <input type="checkbox" name="ocultar_comissao" value="1" defaultChecked={props.ocultarComissao} className="mt-1 h-4 w-4" />
              <span>
                <span className="block font-semibold">Ocultar comissão na página principal</span>
                <span className="block text-xs text-slate-500">Para mostrar a tela na frente do cliente. O olho da página principal só revela a comissão com a sua senha.</span>
              </span>
            </label>
            <button className={`${btnOuro} w-full`} disabled={pend}>Salvar</button>
          </form>
        </Card>
      )}

      {aba === "config" && gerencia && cfg && (
        <div className="space-y-3">
          <ConfigEditor
            titulo={props.papel === "DONO" ? "Padrão da empresa (suas cotas)" : "Minha unidade"}
            inicial={cfg}
            ehPadrao={props.papel === "DONO"}
          />
          {props.papel === "DONO" && props.configsAdmins.length > 0 && (
            <>
              <p className="pt-2 text-xs font-bold uppercase tracking-wide text-slate-500">Administradores de cotas</p>
              {props.configsAdmins.map((g) => (
                <ConfigEditor key={g.authUserId} titulo={g.nome} inicial={g.cfg} ehPadrao={false} alvoAuthId={g.authUserId} />
              ))}
            </>
          )}
        </div>
      )}

      {aba === "equipe" && gerencia && (
        <div className="space-y-3">
          <Card className="space-y-2">
            <p className="font-semibold">Link de cadastro</p>
            <p className="text-xs text-slate-500">Vale 7 dias. Quem se cadastra pelo link entra só no portal, sem acesso ao ERP.</p>
            <div className="grid grid-cols-2 gap-2">
              <button className={btnSec} disabled={pend} onClick={() => start(async () => { const r = await gerarConviteAction("VENDEDOR"); if (r.ok) setConvite(`${location.origin}/contempladas/cadastro/${r.token}`); })}>Link de revenda</button>
              {props.papel === "DONO" && (
                <button className={btnSec} disabled={pend} onClick={() => start(async () => { const r = await gerarConviteAction("GERENTE"); if (r.ok) setConvite(`${location.origin}/contempladas/cadastro/${r.token}`); })}>Link de administrador de cotas</button>
              )}
            </div>
            {convite && (
              <div className="space-y-2 rounded-xl bg-slate-50 p-3 text-xs">
                <p className="select-all break-all">{convite}</p>
                <div className="grid grid-cols-2 gap-2">
                  <button className={btnSec} onClick={() => navigator.clipboard.writeText(convite)}>Copiar</button>
                  <a className={`${btnSec} text-center`} href={`https://wa.me/?text=${encodeURIComponent(`Seu cadastro no portal de cotas contempladas: ${convite}`)}`} target="_blank" rel="noreferrer">WhatsApp</a>
                </div>
              </div>
            )}
          </Card>

          <Card className="space-y-2">
            <p className="font-semibold">Cadastrar agora</p>
            <input className={inputCls} placeholder="Nome" value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} />
            <input className={inputCls} type="email" placeholder="E-mail (login)" value={novo.email} onChange={(e) => setNovo({ ...novo, email: e.target.value })} />
            <TelInput value={novo.telefone} onChange={(v) => setNovo({ ...novo, telefone: v })} />
            <input className={inputCls} placeholder="Senha inicial (mín. 8)" value={novo.senha} onChange={(e) => setNovo({ ...novo, senha: e.target.value })} />
            {props.papel === "DONO" && (
              <select className={inputCls} value={novo.papel} onChange={(e) => setNovo({ ...novo, papel: e.target.value as "GERENTE" | "VENDEDOR" })}>
                <option value="VENDEDOR">Revenda</option>
                <option value="GERENTE">Administrador de cotas</option>
              </select>
            )}
            <button className={`${btnOuro} w-full`} disabled={pend}
              onClick={() => start(async () => {
                const r = await cadastrarUsuarioAction(novo);
                setAviso(r.ok ? `✅ ${novo.nome} cadastrado. Login: ${novo.email}` : `⚠️ ${r.erro}`);
                if (r.ok) { setNovo({ nome: "", email: "", telefone: "", senha: "", papel: "VENDEDOR" }); router.refresh(); }
              })}>Cadastrar</button>
          </Card>

          {pendentes.length > 0 && (
            <Card className="space-y-2 border-amber-300 bg-amber-50">
              <p className="font-bold text-amber-900">Solicitações de acesso ({pendentes.length})</p>
              {pendentes.map((m) => (
                <div key={m.id} className="rounded-xl bg-white p-3 text-sm">
                  <p className="font-bold">{m.nome} <span className="font-normal text-slate-500">· {TIPO_TXT[m.tipo_cadastro ?? ""] ?? (m.papel === "GERENTE" ? "Administrador de cotas" : "Revenda")}</span></p>
                  <p className="text-xs text-slate-600">
                    {m.email} · {mascaraTelefone(m.telefone ?? "")} · CPF {mascaraPix("CPF", m.cpf ?? "")}
                    {m.empresa ? ` · ${m.empresa}` : ""}{m.cnpj ? ` (${mascaraPix("CNPJ", m.cnpj)})` : ""}{m.administradora ? ` · ${m.administradora}` : ""}{m.cidade ? ` · ${m.cidade}` : ""}
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white" disabled={pend} onClick={() => agir(async () => { const r = await decidirSolicitacaoAction(m.id, true); if (!r.ok) throw new Error(r.erro); }, `✅ ${m.nome} aprovado.`)}>Aprovar</button>
                    <button className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold" disabled={pend} onClick={() => agir(async () => { const r = await decidirSolicitacaoAction(m.id, false); if (!r.ok) throw new Error(r.erro); })}>Recusar</button>
                    {m.telefone && <a className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-emerald-700" href={`https://wa.me/55${m.telefone}`} target="_blank" rel="noreferrer">WhatsApp</a>}
                  </div>
                </div>
              ))}
            </Card>
          )}

          <Card className="space-y-1">
            <p className="mb-1 font-semibold">Usuários do portal</p>
            {!props.equipe.length && <p className="text-sm text-slate-500">Ninguém cadastrado ainda.</p>}
            {([
              ["Administradoras de cotas", (m: Membro) => m.papel === "GERENTE"],
              ["Revendas", (m: Membro) => m.papel === "VENDEDOR" && !m.responsavel_auth_id],
              ["Colaboradores", (m: Membro) => Boolean(m.responsavel_auth_id)],
            ] as const).map(([grupo, filtro]) => {
              const lista = props.equipe.filter((m) => m.status !== "PENDENTE" && filtro(m));
              if (!lista.length) return null;
              return (
              <div key={grupo} className="pt-2">
              <p className="mt-2 text-xs font-bold uppercase tracking-wider text-slate-500">{grupo} ({lista.length})</p>
            {lista.map((m) => (
              <div key={m.id} className="border-t border-slate-100">
              <div className="flex items-center justify-between gap-2 py-2">
                <span className="text-sm"><b>{m.nome}</b><span className="block text-xs text-slate-500">{m.email} · {m.responsavel_auth_id ? `colaborador de ${m.responsavel_nome ?? "—"} · ${Number(m.colaborador_percentual ?? 0).toLocaleString("pt-BR")}%` : m.papel === "GERENTE" ? "administradora de cotas" : "revenda"}{m.empresa ? ` · ${m.empresa}` : ""}{m.cidade ? ` · ${m.cidade}` : ""}{m.status === "RECUSADO" ? " · recusado" : ""}</span></span>
                <div className="flex flex-wrap justify-end gap-1">
                  {props.papel === "DONO" && (
                    <button className="rounded-lg bg-[#0047bb] px-2 py-1 text-xs font-bold text-white" onClick={() => setEditando(editando?.id === m.id ? null : {
                      id: m.id, nome: m.nome, email: m.email, telefone: mascaraTelefone(m.telefone ?? ""), senha: "", papel: m.responsavel_auth_id ? "COLABORADOR" : m.papel,
                      responsavelAuthId: m.responsavel_auth_id ?? props.authUserId, percentual: String(m.colaborador_percentual ?? 30),
                      administradora: m.administradora ?? "", cidade: m.cidade ?? "", empresa: m.empresa ?? "",
                      cnpj: mascaraPix("CNPJ", m.cnpj ?? ""), cpf: mascaraPix("CPF", m.cpf ?? ""),
                      pixTipo: m.pix?.tipo ?? "CELULAR", pixChave: m.pix?.chave ?? "", pixFavorecido: m.pix?.favorecido ?? "",
                    })}>{editando?.id === m.id ? "Fechar" : "Editar"}</button>
                  )}
                  {props.papel === "DONO" && !m.responsavel_auth_id && (
                    <button className="rounded-lg bg-slate-100 px-2 py-1 text-xs" disabled={pend} onClick={() => agir(() => atualizarUsuarioAction(m.id, { papel: m.papel === "GERENTE" ? "VENDEDOR" : "GERENTE" }))}>
                      {m.papel === "GERENTE" ? "→ revenda" : "→ administradora"}
                    </button>
                  )}
                  <button className={`rounded-lg px-2 py-1 text-xs ${m.ocultar_comissao ? "bg-slate-800 text-white" : "bg-slate-100"}`} disabled={pend} title="Ocultar comissão na página principal (o olho pede a senha)" onClick={() => agir(async () => { const r = await ocultarComissaoMembroAction(m.id, !m.ocultar_comissao); if (!r.ok) throw new Error(r.erro); })}>
                    {m.ocultar_comissao ? "Comissão oculta" : "Ocultar comissão"}
                  </button>
                  {props.papel === "DONO" && !m.responsavel_auth_id && (
                    <button type="button" className="rounded-lg bg-red-100 px-2 py-1 text-xs text-red-700" disabled={pend} onClick={() => {
                      if (!confirm(`Remover todas as cotas de ${m.nome} do catálogo? As reservas em aberto dessas cotas serão canceladas e o histórico de vendas será preservado.`)) return;
                      agir(async () => {
                        const total = await removerCotasParceiroAction(m.id);
                        setAviso(total ? `${total} cota(s) de ${m.nome} removida(s) do catálogo.` : "O parceiro já está sem cotas no catálogo.");
                      });
                    }}>Remover todas as cotas</button>
                  )}
                  {(props.papel === "DONO" || m.papel === "VENDEDOR") && (
                    <button type="button" className={`rounded-lg px-2 py-1 text-xs ${m.ativo ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800"}`} disabled={pend} onClick={() => {
                      if (m.ativo && !confirm(`Inativar ${m.nome}? As cotas disponíveis ou reservadas sairão do catálogo e as reservas em aberto serão canceladas.`)) return;
                      agir(() => atualizarUsuarioAction(m.id, { ativo: !m.ativo }), m.ativo ? "Parceiro e cotas inativados." : "Parceiro ativado.");
                    }}>
                      {m.ativo ? "Inativar" : "Ativar"}
                    </button>
                  )}
                </div>
              </div>
              {editando?.id === m.id && (
                <form className="mb-3 grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-2" onSubmit={(e) => {
                  e.preventDefault();
                  start(async () => {
                    const { id, ...d } = editando;
                    const r = await editarMembroAction(id, { ...d, percentual: Number(d.percentual) });
                    setAviso(r.ok ? `✅ ${d.nome} atualizado.` : `⚠️ ${r.erro}`);
                    if (r.ok) { setEditando(null); router.refresh(); }
                  });
                }}>
                  <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Nome completo<input className={inputCls} value={editando.nome} onChange={(e) => setEditando({ ...editando, nome: e.target.value })} /></label>
                  <label className="text-xs font-semibold text-slate-600">E-mail de login<input className={inputCls} type="email" value={editando.email} onChange={(e) => setEditando({ ...editando, email: e.target.value })} /></label>
                  <label className="text-xs font-semibold text-slate-600">WhatsApp<TelInput value={editando.telefone} onChange={(v) => setEditando({ ...editando, telefone: v })} /></label>
                  <label className="text-xs font-semibold text-slate-600">CPF<input className={inputCls} value={editando.cpf} onChange={(e) => setEditando({ ...editando, cpf: mascaraPix("CPF", e.target.value) })} /></label>
                  <label className="text-xs font-semibold text-slate-600">Papel
                    <select className={inputCls} value={editando.papel} onChange={(e) => setEditando({ ...editando, papel: e.target.value as "GERENTE" | "VENDEDOR" | "COLABORADOR" })}>
                      <option value="GERENTE">Administradora de cotas</option>
                      <option value="VENDEDOR">Revenda</option>
                      <option value="COLABORADOR">Colaborador</option>
                    </select>
                  </label>
                  {editando.papel === "COLABORADOR" && (
                    <>
                      <label className="text-xs font-semibold text-slate-600">Colaborador de
                        <select className={inputCls} value={editando.responsavelAuthId} onChange={(e) => setEditando({ ...editando, responsavelAuthId: e.target.value })}>
                          <option value={props.authUserId}>Dono do portal (administradora e revenda)</option>
                          {props.equipe.filter((x) => x.id !== editando.id && !x.responsavel_auth_id && x.status === "ATIVO").map((x) => (
                            <option key={x.id} value={x.auth_user_id}>{x.nome} · {x.papel === "GERENTE" ? "administradora" : "revenda"}</option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs font-semibold text-slate-600">% da comissão para o colaborador
                        <input className={inputCls} type="number" min={0} max={100} step="0.5" value={editando.percentual} onChange={(e) => setEditando({ ...editando, percentual: e.target.value })} />
                      </label>
                    </>
                  )}
                  <label className="text-xs font-semibold text-slate-600">Nome da empresa<input className={inputCls} value={editando.empresa} onChange={(e) => setEditando({ ...editando, empresa: e.target.value })} /></label>
                  <label className="text-xs font-semibold text-slate-600">CNPJ<input className={inputCls} value={editando.cnpj} onChange={(e) => setEditando({ ...editando, cnpj: mascaraPix("CNPJ", e.target.value) })} /></label>
                  <label className="text-xs font-semibold text-slate-600">Administradora<input className={inputCls} value={editando.administradora} onChange={(e) => setEditando({ ...editando, administradora: e.target.value })} /></label>
                  <label className="text-xs font-semibold text-slate-600">Cidade<input className={inputCls} value={editando.cidade} onChange={(e) => setEditando({ ...editando, cidade: e.target.value })} /></label>
                  <div className="text-xs font-semibold text-slate-600 sm:col-span-2">Chave PIX (aparece no Negociar das cotas dele)
                    <PixInput tipo={editando.pixTipo as TipoPix} valor={editando.pixChave} onChange={(t, v) => setEditando({ ...editando, pixTipo: t, pixChave: v })} />
                  </div>
                  <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Favorecido do PIX<input className={inputCls} value={editando.pixFavorecido} onChange={(e) => setEditando({ ...editando, pixFavorecido: e.target.value })} /></label>
                  <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Nova senha (deixe em branco para manter)<input className={inputCls} type="password" minLength={8} value={editando.senha} onChange={(e) => setEditando({ ...editando, senha: e.target.value })} /></label>
                  <button className={`${btnOuro} sm:col-span-2`} disabled={pend}>Salvar alterações</button>
                </form>
              )}
              </div>
            ))}
              </div>
              );
            })}
          </Card>

          {props.papel === "DONO" && props.usuariosErp.length > 0 && (
            <Card className="space-y-1">
              <p className="mb-1 font-semibold">Usuários do ERP com gerência no portal</p>
              {props.usuariosErp.map((u) => (
                <label key={u.id} className="flex items-center justify-between gap-2 border-t border-slate-100 py-2">
                  <span className="text-sm"><b>{u.nome}</b><span className="block text-xs text-slate-500">{u.email} · {u.perfil}</span></span>
                  <input type="checkbox" className="h-6 w-6 accent-[#0047bb]" disabled={pend || u.perfil === "master"} checked={u.perfil === "master" || u.contempladas_pode_enviar}
                    onChange={(e) => agir(() => permissaoEnvioAction(u.id, e.target.checked))} />
                </label>
              ))}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
