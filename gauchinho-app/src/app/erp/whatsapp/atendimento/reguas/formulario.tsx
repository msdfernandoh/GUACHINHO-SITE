"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { cabecalhoRegua, publicosRegua, type ComponenteModelo, type PublicoRegua } from "@/lib/whatsapp/operacao/regras";

export type Opcao = { id: string; nome: string };
type Instancia = Opcao & { waba_id: string };
type Modelo = Instancia & { idioma: string; componentes: ComponenteModelo[] };
type ReguaLista = { id: string; nome: string; publico: PublicoRegua; status: string; instancia_id: string };

const endpoint = "/api/erp/whatsapp/reguas-comerciais";
const campo = "mt-1 block w-full rounded-lg border bg-transparent px-3 py-2";
const botao = "rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-50";
const principal = botao + " border-emerald-700 bg-emerald-700 text-white";

async function consultar(url: string, init?: RequestInit) {
  const resposta = await fetch(url, init);
  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro || "Não foi possível concluir a operação.");
  return dados;
}

const camposPublico: Record<PublicoRegua, string[]> = {
  leads: [], contatos: [], boletos: ["grupo", "cota", "competencia"],
  extratos: ["competencia"], contemplacoes: ["grupo", "cota", "data", "credito"],
};
const rotulosVariaveis: Record<string, string> = {
  competencia: "Competência", credito: "Crédito", data: "Data", cota: "Cota", grupo: "Grupo",
};

function modelosCompativeis(modelos: Modelo[], waba: string | undefined, publico: PublicoRegua) {
  const tipo = cabecalhoRegua(publico);
  return modelos.filter(m => {
    const header = m.componentes?.find(c => c.type?.toUpperCase() === "HEADER")?.format?.toLowerCase();
    return m.waba_id === waba && (tipo ? header === tipo : !header || header === "text");
  });
}

export function FormularioRegua({ instancias, etapas, modelos, usuarios, participantes, publicos, inicial }: {
  instancias: Instancia[]; etapas: Opcao[]; modelos: Modelo[]; usuarios: Opcao[]; participantes: Opcao[];
  publicos: PublicoRegua[]; inicial: PublicoRegua;
}) {
  const [instancia, setInstancia] = useState(instancias[0]?.id ?? "");
  const [publico, setPublico] = useState(inicial);
  const [quantidade, setQuantidade] = useState(1);
  const [modelosEtapas, setModelosEtapas] = useState<Record<number, string>>({});
  const [respostaTipo, setRespostaTipo] = useState("");
  const [pendente, setPendente] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const router = useRouter();
  const tipo = cabecalhoRegua(publico);
  const disponiveis = modelosCompativeis(modelos, instancias.find(i => i.id === instancia)?.waba_id, publico);

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    const etapas = Array.from({ length: quantidade }, (_, i) => ({
      ordem: i + 1, espera_horas: Number(form.get("espera_" + i)), template_id: modelosEtapas[i],
      variaveis: Object.fromEntries(Array.from(form.entries())
        .filter(([nome]) => nome.startsWith("fonte_" + i + "_"))
        .map(([nome, valor]) => {
          const chave = nome.slice(("fonte_" + i + "_").length);
          return [chave, valor === "literal" ? "literal:" + String(form.get("literal_" + i + "_" + chave) ?? "").trim() : valor];
        })),
    }));
    const config = {
      nome: form.get("nome"), instancia_id: instancia, publico, etapa_crm_id: form.get("etapa_crm_id") || null,
      responsavel_id: tipo ? null : form.get("consultor") || null,
      participante_id: tipo ? form.get("consultor") || null : null,
      origem: String(form.get("origem") ?? "").trim() || null,
      hora_inicio: form.get("hora_inicio"), hora_fim: form.get("hora_fim"),
      dias: form.getAll("dias").map(Number), intervalo_segundos: Number(form.get("intervalo_segundos")),
      dia_mensal: Number(form.get("dia_mensal") || 1), etapas,
      resposta_tipo: respostaTipo || null, resposta_legenda: String(form.get("resposta_legenda") || "") || null,
    };
    const corpo = new FormData();
    corpo.set("config", JSON.stringify(config));
    const arquivo = form.get("arquivo");
    if (arquivo instanceof File && arquivo.size) corpo.set("arquivo", arquivo);
    setPendente(true);
    setMensagem("");
    try {
      await consultar(endpoint, { method: "POST", body: corpo });
      setMensagem("Rascunho salvo. Confira o público na lista antes de ativar.");
      router.refresh();
    } catch (erro) {
      setMensagem(erro instanceof Error ? erro.message : "Não foi possível salvar.");
    } finally {
      setPendente(false);
    }
  }

  return <form onSubmit={salvar} className="space-y-5 rounded-xl border p-5">
    <h2 className="text-lg font-semibold">Nova régua</h2>
    <div className="grid gap-4 sm:grid-cols-2">
      <label>Nome<input name="nome" required minLength={2} maxLength={120} className={campo} /></label>
      <label>Público<select className={campo} value={publico} onChange={e => {
        setPublico(e.target.value as PublicoRegua);
        setQuantidade(1);
        setModelosEtapas({});
        setRespostaTipo("");
      }}>{publicos.map(p => <option key={p} value={p}>{publicosRegua[p]}</option>)}</select></label>
      <label>Instância<select className={campo} value={instancia} onChange={e => {
        setInstancia(e.target.value);
        setModelosEtapas({});
      }}>{instancias.map(i => <option key={i.id} value={i.id}>{i.nome}</option>)}</select></label>
      <label>Consultor<select key={publico} name="consultor" className={campo}>
        <option value="">Todos os consultores</option>
        {(tipo ? participantes : usuarios).map(u => <option key={u.id} value={u.id}>{u.nome}</option>)}
      </select></label>
      {publico === "leads" && <>
        <label>Etapa de entrada do CRM<select name="etapa_crm_id" className={campo}>
          <option value="">Todas as etapas abertas</option>
          {etapas.map(e => <option key={e.id} value={e.id}>{e.nome}</option>)}
        </select></label>
        <label>Origem do lead (opcional)<input name="origem" maxLength={100} className={campo} /></label>
      </>}
      {(publico === "boletos" || publico === "extratos") && <label>Enviar a partir do dia
        <input name="dia_mensal" type="number" min={1} max={28} defaultValue={1} required className={campo} />
      </label>}
    </div>
    <fieldset className="space-y-3 rounded-lg border p-4">
      <legend className="px-1 font-medium">Janela de envio · horário de Cuiabá</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        <label>Início<input name="hora_inicio" type="time" defaultValue="09:00" required className={campo} /></label>
        <label>Fim<input name="hora_fim" type="time" defaultValue="18:00" required className={campo} /></label>
        <label>Intervalo mínimo em segundos<input name="intervalo_segundos" type="number" min={60} max={3600} defaultValue={60} required className={campo} /></label>
      </div>
      <div className="flex flex-wrap gap-3">
        {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((dia, i) =>
          <label key={dia} className="inline-flex items-center gap-1"><input type="checkbox" name="dias" value={i} defaultChecked={i > 0 && i < 6} />{dia}</label>)}
      </div>
    </fieldset>
    {!disponiveis.length && <p className="text-sm">Sincronize em Templates um modelo aprovado{tipo ? " com cabeçalho de " + (tipo === "document" ? "documento" : "imagem") : ""} para esta instância.</p>}
    {Array.from({ length: quantidade }, (_, i) => {
      const modelo = disponiveis.find(m => m.id === modelosEtapas[i]);
      return <fieldset key={i} className="space-y-3 rounded-lg border p-4">
        <legend className="px-1 font-medium">Mensagem {i + 1}</legend>
        <label className="block">Template aprovado<select required className={campo} value={modelosEtapas[i] ?? ""}
          onChange={e => setModelosEtapas(atuais => ({ ...atuais, [i]: e.target.value }))}>
          <option value="">Selecione</option>
          {disponiveis.map(m => <option key={m.id} value={m.id}>{m.nome} · {m.idioma}</option>)}
        </select></label>
        {modelo?.componentes.find(c => c.type?.toUpperCase() === "BODY")?.text &&
          <p className="whitespace-pre-wrap rounded-lg bg-slate-500/10 p-3 text-sm">{modelo.componentes.find(c => c.type?.toUpperCase() === "BODY")?.text}</p>}
        <label className="block">{i ? "Horas após a mensagem anterior" : "Horas após entrar na régua"}
          <input name={"espera_" + i} required type="number" min={0} max={8760} defaultValue={0} className={campo} /></label>
        {modelo?.componentes.flatMap(c => {
          const area = c.type?.toLowerCase();
          if (area !== "body" && area !== "header") return [];
          const numeros = [...new Set(Array.from((c.text || "").matchAll(/\{\{(\d+)\}\}/g), m => m[1]))];
          return numeros.map(numero => <Variavel key={modelo.id + area + numero} nome={i + "_" + area + "." + numero}
            rotulo={(area === "header" ? "Cabeçalho" : "Mensagem") + " · variável " + numero} publico={publico} />);
        })}
      </fieldset>;
    })}
    {!tipo && <fieldset className="space-y-3 rounded-lg border p-4">
      <legend className="px-1 font-medium">Após a resposta do destinatário</legend>
      <label className="block">Ação<select value={respostaTipo} onChange={e => setRespostaTipo(e.target.value)} className={campo}>
        <option value="">Encerrar a sequência e seguir no atendimento</option>
        <option value="image">Responder com imagem</option>
        <option value="video">Responder com vídeo</option>
      </select></label>
      {respostaTipo && <>
        <label className="block">Arquivo de até 4 MB<input name="arquivo" type="file" required className={campo}
          accept={respostaTipo === "video" ? "video/mp4" : "image/png,image/jpeg"} /></label>
        <label className="block">Legenda (opcional)<input name="resposta_legenda" maxLength={1024} className={campo} /></label>
      </>}
    </fieldset>}
    <div className="flex flex-wrap gap-3">
      {!tipo && <button type="button" disabled={quantidade >= 20} className={botao} onClick={() => setQuantidade(q => q + 1)}>Adicionar mensagem</button>}
      {quantidade > 1 && <button type="button" className={botao} onClick={() => {
        setModelosEtapas(atuais => Object.fromEntries(Object.entries(atuais).filter(([i]) => Number(i) < quantidade - 1)));
        setQuantidade(q => q - 1);
      }}>Remover última</button>}
      <button disabled={pendente || !disponiveis.length} className={principal}>Salvar rascunho</button>
    </div>
    {mensagem && <p role="status">{mensagem}</p>}
  </form>;
}

function Variavel({ nome, rotulo, publico }: { nome: string; rotulo: string; publico: PublicoRegua }) {
  const [fonte, setFonte] = useState("nome");
  return <div className="grid gap-2 sm:grid-cols-2">
    <label>{rotulo}<select name={"fonte_" + nome} className={campo} value={fonte} onChange={e => setFonte(e.target.value)}>
      <option value="nome">Nome completo</option><option value="primeiro_nome">Primeiro nome</option>
      {camposPublico[publico].map(c => <option key={c} value={c}>{rotulosVariaveis[c]}</option>)}
      <option value="literal">Texto fixo</option>
    </select></label>
    {fonte === "literal" && <label>Texto fixo<input name={"literal_" + nome} className={campo} required maxLength={490} /></label>}
  </div>;
}

type Detalhe = { total: number; amostra: { referencia_id: string; nome: string; numero: string }[];
  fila: { id: string; numero: string; status: string; etapa: number; motivo: string | null }[] };

export function ListaReguas({ reguas, instancias }: { reguas: ReguaLista[]; instancias: Opcao[] }) {
  const [aberta, setAberta] = useState<string | null>(null);
  const [detalhe, setDetalhe] = useState<Detalhe | null>(null);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const router = useRouter();
  async function operar(id: string, status?: string) {
    setOcupado(true);
    setErro("");
    try {
      if (status) {
        await consultar(endpoint, { method: "PATCH", body: JSON.stringify({ id, status }), headers: { "Content-Type": "application/json" } });
        router.refresh();
      }
      setDetalhe(await consultar(endpoint + "?id=" + encodeURIComponent(id)));
      setAberta(id);
    } catch (erro) {
      setErro(erro instanceof Error ? erro.message : "Falha ao consultar a régua.");
    } finally {
      setOcupado(false);
    }
  }
  const rotulos: Record<string, string> = {
    ativa: "Ativa", pausada: "Pausada", rascunho: "Rascunho", arquivada: "Arquivada",
    pendente: "Pendente", processando: "Processando", aguarda_resposta: "Aguardando resposta",
    respondido: "Respondido", concluido: "Concluído", fora_publico: "Fora do público", falhou: "Falhou", incerto: "A confirmar",
  };
  return <section className="space-y-3 rounded-xl border p-5">
    <h2 className="text-lg font-semibold">Réguas cadastradas</h2>
    {!reguas.length && <p className="text-sm">Nenhuma régua cadastrada.</p>}
    {reguas.map(r => <article key={r.id} className="space-y-3 rounded-lg border p-3">
      <div>
        <h3 className="font-semibold">{r.nome}</h3>
        <p className="text-sm">{publicosRegua[r.publico]} · {instancias.find(i => i.id === r.instancia_id)?.nome || "Instância indisponível"} · {rotulos[r.status]}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={ocupado} className={botao} onClick={() => operar(r.id)}>Prévia e fila</button>
        {aberta === r.id && (r.status === "rascunho" || r.status === "pausada") &&
          <button type="button" disabled={ocupado} className={principal} onClick={() => operar(r.id, "ativa")}>{r.status === "pausada" ? "Retomar" : "Ativar régua"}</button>}
        {r.status === "ativa" && <button type="button" disabled={ocupado} className={botao} onClick={() => operar(r.id, "pausada")}>Pausar</button>}
        {aberta === r.id && (r.status === "rascunho" || r.status === "pausada") &&
          <button type="button" disabled={ocupado} className={botao} onClick={() => operar(r.id, "arquivada")}>Arquivar</button>}
      </div>
      {aberta === r.id && detalhe && <div className="space-y-2 border-t pt-3 text-sm">
        <p className="font-medium">{detalhe.total} registros elegíveis agora</p>
        {!!detalhe.amostra.length && <ul className="space-y-1">{detalhe.amostra.map((p, i) =>
          <li key={p.referencia_id + i}>{p.nome} · {p.numero}</li>)}</ul>}
        {!!detalhe.fila.length && <><p className="font-medium">Fila recente</p><ul className="space-y-1">{detalhe.fila.map(f =>
          <li key={f.id}>{f.numero} · {rotulos[f.status] || f.status}{f.motivo ? " · " + f.motivo : ""}</li>)}</ul></>}
      </div>}
    </article>)}
    {erro && <p role="alert">{erro}</p>}
  </section>;
}

export function AutorizacoesRegua() {
  const [mensagem, setMensagem] = useState("");
  const [ocupado, setOcupado] = useState(false);
  async function registrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const numeros = String(form.get("numeros")).split(/[\r\n,;]+/).map(t => t.trim()).filter(Boolean);
    setOcupado(true);
    setMensagem("");
    try {
      const resposta = await consultar(endpoint + "?acao=autorizacao", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ numeros, finalidade: form.get("finalidade"), confirmada: form.has("confirmada") }),
      });
      setMensagem(resposta.total + " número(s) registrado(s).");
    } catch (erro) {
      setMensagem(erro instanceof Error ? erro.message : "Não foi possível registrar.");
    } finally {
      setOcupado(false);
    }
  }
  return <details className="rounded-xl border p-5">
    <summary className="cursor-pointer font-semibold">Autorizações e descadastros</summary>
    <form onSubmit={registrar} className="mt-4 space-y-3">
      <label className="block">Operação<select name="finalidade" className={campo}>
        <option value="comercial">Registrar autorização comercial</option>
        <option value="servico">Registrar autorização de boletos, extratos e contemplações</option>
        <option value="descadastro">Registrar descadastro</option>
      </select></label>
      <label className="block">Telefones, um por linha<textarea name="numeros" required className={campo} rows={4} /></label>
      <label className="flex items-start gap-2"><input type="checkbox" name="confirmada" required />
        Confirmo que estes números autorizaram o contato ou pediram descadastro, conforme a operação escolhida.
      </label>
      <button className={botao} disabled={ocupado}>Registrar</button>
      {mensagem && <p role="status">{mensagem}</p>}
    </form>
  </details>;
}
