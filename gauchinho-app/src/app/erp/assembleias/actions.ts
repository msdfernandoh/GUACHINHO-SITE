"use server";

import { resolverQuantidadeCotasGrupo } from "@/lib/grupos-sorteio/calcular-palavra-chave";
import { refresh, revalidatePath } from "next/cache";
import { registrarStatusOperacionalCota } from "@/lib/erp/status-operacional-cota";
import { createClient } from "@/lib/supabase/server";
import { requireErpRouteAccess } from "@/lib/erp/erp-acesso-server";
import { valorCreditoPorCota } from "@/lib/erp/valor-credito-cota";
import { listarGruposParaAssembleias } from "@/lib/erp/grupos-assembleias";
import { listGruposAutorizadosForEmpresa, assertEmpresaPodeAcessarGrupo } from "@/lib/grupos/catalogo-autorizado-service";
import { buscarPrimeiroPremioFederalPorData } from "@/lib/grupos-sorteio/buscar-resultado-federal";
import {
  calcularPedraPorLoteriaFederal,
  validarPrimeiroPremioFederal,
} from "@/lib/erp/assembleias";

import { chaveRecusa, indicadoresContemplacoes, identificarContemplacoesDaCarteira, normalizarCotaContemplacao, type CotaCarteiraContemplacao, cotasUnicas, contempladasAtivas, type ResultadoAssembleia } from "@/lib/erp/contemplacoes";
import { carregarResultados, resumoGruposAssembleia } from "@/lib/erp/assembleias-resumo";
import { classificarSimulacoes, percentualAtrasoValido } from "@/lib/erp/simulacao-contemplacao";

async function requireAssembleias(write = false) {
  const { usuario, empresaAtiva } = await requireErpRouteAccess("assembleias");
  const supabase = await createClient();
  if (write) {
    const { data, error } = await supabase.rpc("can_write_tenant_internal", { p_empresa_id: empresaAtiva.id });
    if (error || data !== true) throw new Error("Sem permissão para alterar assembleias.");
  }
  return { supabase, empresaId: empresaAtiva.id, usuarioId: usuario.id };
}

export async function buscarResultadoFederalAction(dataSorteio: string) {
  await requireAssembleias(false);
  const limpa = String(dataSorteio ?? "").trim();
  if (!limpa) throw new Error("Informe a data do sorteio.");
  return await buscarPrimeiroPremioFederalPorData(limpa);
}

export async function createAssembleiaAction(formData: FormData) {
  const { supabase, empresaId, usuarioId } = await requireAssembleias(true);
  const grupoId = String(formData.get("grupo_id") ?? "").trim();
  const dataAssembleia = String(formData.get("data_assembleia") ?? "").trim();
  const numeroRaw = String(formData.get("numero_assembleia") ?? "").trim();
  const primeiroPremio = String(formData.get("primeiro_premio_federal") ?? "").trim();
  const modo = String(formData.get("modo") ?? "").trim() || (primeiroPremio ? "FEDERAL" : "MANUAL");

  if (!grupoId || !/^\d{4}-\d{2}-\d{2}$/.test(dataAssembleia)) throw new Error("Grupo e data são obrigatórios.");
  const numero = numeroRaw ? Number(numeroRaw) : null;
  if (numero != null && (!Number.isSafeInteger(numero) || numero <= 0)) throw new Error("Número da assembleia inválido.");
  const observacao = String(formData.get("observacao") ?? "").trim() || null;

  const gruposAutorizados = await listarGruposParaAssembleias(supabase, empresaId);
  if (!gruposAutorizados || gruposAutorizados.length === 0) {
    throw new Error("Nenhum grupo autorizado disponível para este tenant.");
  }

  const isTodos = grupoId === "TODOS" || grupoId === "TODOS_GRUPOS";

  if (modo === "FEDERAL" || primeiroPremio) {
    if (!validarPrimeiroPremioFederal(primeiroPremio)) {
      throw new Error("O 1º Prêmio da Loteria Federal deve conter exatamente 5 dígitos numéricos.");
    }

    if (isTodos) {
      const rows = gruposAutorizados.map((g) => {
        const cotas = resolverQuantidadeCotasGrupo(g);
        if (cotas == null) throw new Error(`Cadastre a quantidade de cotas do grupo ${g.codigo_grupo}.`);
        const pedraCalculada = calcularPedraPorLoteriaFederal(primeiroPremio, cotas);
        return {
          empresa_id: empresaId,
          grupo_id: g.id,
          data_assembleia: dataAssembleia,
          numero_assembleia: numero,
          pedra_sorteada: pedraCalculada,
          observacao: `Loteria Federal (1º Prêmio ${primeiroPremio}) · ${g.codigo_grupo} (${cotas} cotas)${observacao ? ` · ${observacao}` : ""}`,
          criado_por_usuario_id: usuarioId,
        };
      });
      const { error } = await supabase.from("erp_assembleias_grupo").insert(rows);
      if (error) throw new Error(error.message);
    } else {
      const g = gruposAutorizados.find((x) => x.id === grupoId);
      if (!g) throw new Error("Grupo não autorizado para esta empresa.");
      const cotas = resolverQuantidadeCotasGrupo(g);
      if (cotas == null) throw new Error(`Cadastre a quantidade de cotas do grupo ${g.codigo_grupo}.`);
      const pedraCalculada = calcularPedraPorLoteriaFederal(primeiroPremio, cotas);
      const { error } = await supabase.from("erp_assembleias_grupo").insert({
        empresa_id: empresaId,
        grupo_id: grupoId,
        data_assembleia: dataAssembleia,
        numero_assembleia: numero,
        pedra_sorteada: pedraCalculada,
        observacao: `Loteria Federal (1º Prêmio ${primeiroPremio}) · ${g?.codigo_grupo ?? ""} (${cotas} cotas)${observacao ? ` · ${observacao}` : ""}`,
        criado_por_usuario_id: usuarioId,
      });
      if (error) throw new Error(error.message);
    }
  } else {
    // Modo Manual direto com pedra_sorteada fixa
    const pedra = Number(formData.get("pedra_sorteada"));
    if (!Number.isSafeInteger(pedra) || pedra < 0) throw new Error("Pedra sorteada inválida.");

    if (isTodos) {
      const rows = gruposAutorizados.map((g) => ({
        empresa_id: empresaId,
        grupo_id: g.id,
        data_assembleia: dataAssembleia,
        numero_assembleia: numero,
        pedra_sorteada: pedra,
        observacao,
        criado_por_usuario_id: usuarioId,
      }));
      const { error } = await supabase.from("erp_assembleias_grupo").insert(rows);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase.from("erp_assembleias_grupo").insert({
        empresa_id: empresaId,
        grupo_id: grupoId,
        data_assembleia: dataAssembleia,
        numero_assembleia: numero,
        pedra_sorteada: pedra,
        observacao,
        criado_por_usuario_id: usuarioId,
      });
      if (error) throw new Error(error.message);
    }
  }

  revalidatePath("/erp/assembleias");
}

export async function toggleAtencaoAssembleiaAction(formData: FormData) {
  const { supabase, empresaId, usuarioId } = await requireAssembleias(true);
  const assembleiaId = String(formData.get("assembleia_id") ?? "");
  const cotaId = String(formData.get("cota_id") ?? "");
  const marcada = String(formData.get("marcada") ?? "") === "true";
  if (!assembleiaId || !cotaId) throw new Error("Assembleia e cota são obrigatórias.");
  if (marcada) {
    const { error } = await supabase.from("erp_assembleia_atencoes").delete().eq("empresa_id", empresaId).eq("assembleia_id", assembleiaId).eq("cota_definitiva_id", cotaId);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("erp_assembleia_atencoes").insert({ empresa_id: empresaId, assembleia_id: assembleiaId, cota_definitiva_id: cotaId, marcado_por_usuario_id: usuarioId });
    if (error) throw new Error(error.message);
  }
  revalidatePath("/erp/assembleias");
  refresh();
}


export async function fetchResumoGruposAssembleiaAction(grupoIds: string[]) {
  const { supabase, empresaId } = await requireAssembleias(false);
  const solicitados = new Set(grupoIds);
  const grupos = (await listarGruposParaAssembleias(supabase, empresaId)).filter((g) => solicitados.has(g.id));
  return resumoGruposAssembleia(supabase, grupos);
}

function linhasResultado(rows: ResultadoAssembleia[]) {
  return rows.flatMap(a => cotasUnicas(a.cotas).map((c, i) => ({
    ...c, id: a.id + ":" + i, grupo_id: a.grupo_id,
    assembleia_numero: a.assembleia_numero, assembleia_data: a.assembleia_data,
  })));
}

async function carregarCarteiraContemplacoes(
  supabase: Awaited<ReturnType<typeof createClient>>,
  empresaId: string,
  grupoIds: string[],
) {
  const carteira: CotaCarteiraContemplacao[] = [];
  if (!grupoIds.length) return carteira;

  for (let offset = 0; ; offset += 500) {
    const { data, error } = await supabase.from("cotas_definitivas")
      .select("grupo_id,numero_cota,valor_credito,snapshot_cota,contemplada,data_contemplacao,tipo_contemplacao,venda:vendas(cliente_id,cliente_nome,data_venda,cliente:clientes(nome))")
      .eq("empresa_id", empresaId).in("grupo_id", grupoIds)
      .neq("status", "cancelada").order("id").range(offset, offset + 499);
    if (error) throw new Error("Não foi possível cruzar os resultados com a carteira.");
    for (const cota of data ?? []) {
      const venda = Array.isArray(cota.venda) ? cota.venda[0] : cota.venda;
      const cliente = Array.isArray(venda?.cliente) ? venda.cliente[0] : venda?.cliente;
      const nome = cliente?.nome || venda?.cliente_nome;
      if (!cota.grupo_id || !cota.numero_cota || !venda?.cliente_id || !nome) continue;
      carteira.push({
        grupo_id: cota.grupo_id, numero_cota: cota.numero_cota, cliente_id: venda.cliente_id,
        cliente_nome: nome, data_venda: venda.data_venda,
        valor_credito: valorCreditoPorCota(cota) || null,
        data_contemplacao: cota.contemplada ? cota.data_contemplacao : null,
        tipo_contemplacao: cota.contemplada ? cota.tipo_contemplacao : null,
      });
    }
    if ((data?.length ?? 0) < 500) break;
  }

  return carteira;
}

async function linhasResultadoComCarteira(
  supabase: Awaited<ReturnType<typeof createClient>>,
  empresaId: string,
  resultados: ResultadoAssembleia[],
) {
  const carteira = await carregarCarteiraContemplacoes(supabase, empresaId, [...new Set(resultados.map((a) => a.grupo_id))]);
  return identificarContemplacoesDaCarteira(linhasResultado(resultados), carteira);
}

export type ClienteContemplado = {
  id: string; grupoId: string; cliente: string; grupo: string; cota: string; contratacao: string | null;
  credito: number | null; contemplacao: string; modalidade: string | null;
  situacao: "contemplada" | "desclassificada" | "recusada"; recusaId: string | null;
};

export async function listarClientesContempladosAction(): Promise<ClienteContemplado[]> {
  const { supabase, empresaId } = await requireAssembleias(false);
  const grupos = await listarGruposParaAssembleias(supabase, empresaId);
  const ids = grupos.map((grupo) => grupo.id);
  const [carteira, recusasRes] = await Promise.all([
    carregarCarteiraContemplacoes(supabase, empresaId, ids),
    supabase.from("cota_contemplacao_recusas").select("id,grupo_id,numero_cota,assembleia_data,modalidade").eq("empresa_id", empresaId),
  ]);
  if (recusasRes.error) throw new Error("Não foi possível consultar as recusas de contemplação.");

  const chavesCarteira = new Set(carteira.map(cota => `${cota.grupo_id}:${normalizarCotaContemplacao(cota.numero_cota)}`));
  const resultados = await carregarResultados(supabase, [...new Set(carteira.map(cota => cota.grupo_id))]);
  const linhasCarteira = linhasResultado(resultados).filter(linha =>
    chavesCarteira.has(`${linha.grupo_id}:${normalizarCotaContemplacao(linha.cota)}`),
  );
  const recusas = new Map((recusasRes.data ?? []).map((r) => [chaveRecusa(r.grupo_id, r.numero_cota, r.assembleia_data), r]));

  const codigoPorGrupo = new Map(grupos.map((grupo) => [grupo.id, grupo.codigo_grupo]));
  const porCota = new Map<string, Omit<ClienteContemplado, "id">>();

  for (const linha of identificarContemplacoesDaCarteira(linhasCarteira, carteira, { incluirDesclassificadas: true })) {
    if (!linha.cliente_nosso_nome) continue;
    const cota = normalizarCotaContemplacao(linha.cota);
    const data = linha.assembleia_data.slice(0, 10);
    const recusa = recusas.get(chaveRecusa(linha.grupo_id, cota, data));
    const situacao = linha.situacao_cota === "DESCLASSIFICADA" ? "desclassificada" : recusa ? "recusada" : "contemplada";
    const chave = `${linha.grupo_id}:${cota}:${situacao === "contemplada" ? "c" : data}`;
    const anterior = porCota.get(chave);
    if (anterior && anterior.contemplacao >= linha.assembleia_data) continue;
    porCota.set(chave, {
      grupoId: linha.grupo_id, cliente: linha.cliente_nosso_nome, grupo: codigoPorGrupo.get(linha.grupo_id) ?? "—",
      cota, contratacao: linha.contratacao_da_cota, credito: linha.credito_da_cota,
      contemplacao: linha.assembleia_data, modalidade: linha.modalidade ?? null, situacao, recusaId: recusa?.id ?? null,
    });
  }
  // Recusas registradas sem resultado importado também aparecem, para poder desfazer.
  for (const r of recusasRes.data ?? []) {
    const chave = `${r.grupo_id}:${normalizarCotaContemplacao(r.numero_cota)}:${r.assembleia_data}`;
    if (porCota.has(chave)) continue;
    const titular = carteira.find((c) => c.grupo_id === r.grupo_id && normalizarCotaContemplacao(c.numero_cota) === normalizarCotaContemplacao(r.numero_cota));
    porCota.set(chave, {
      grupoId: r.grupo_id, cliente: titular?.cliente_nome ?? "—", grupo: codigoPorGrupo.get(r.grupo_id) ?? "—", cota: normalizarCotaContemplacao(r.numero_cota),
      contratacao: titular?.data_venda ?? null, credito: titular?.valor_credito ?? null, contemplacao: r.assembleia_data,
      modalidade: r.modalidade, situacao: "recusada", recusaId: r.id,
    });
  }
  for (const cota of carteira) {
    if (!cota.data_contemplacao) continue;
    const numero = normalizarCotaContemplacao(cota.numero_cota);
    const chave = `${cota.grupo_id}:${numero}:c`;
    porCota.set(chave, {
      grupoId: cota.grupo_id, cliente: cota.cliente_nome, grupo: codigoPorGrupo.get(cota.grupo_id) ?? "—",
      cota: numero, contratacao: cota.data_venda, credito: cota.valor_credito ?? null,
      contemplacao: cota.data_contemplacao, modalidade: porCota.get(chave)?.modalidade ?? cota.tipo_contemplacao ?? null, situacao: "contemplada", recusaId: null,
    });
  }

  return [...porCota].map(([id, cota]) => ({ id, ...cota })).sort((a, b) =>
    b.contemplacao.localeCompare(a.contemplacao) || a.cliente.localeCompare(b.cliente, "pt-BR"),
  );
}

/** Cliente não pagou o lance: a cota volta a concorrer como cota normal. */
export async function registrarRecusaContemplacaoAction(grupoId: string, cota: string, data: string, modalidade: string | null) {
  const { supabase, empresaId } = await requireAssembleias(true);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return { ok: false, mensagem: "Data inválida." };
  const concedidos = await listGruposAutorizadosForEmpresa(empresaId, { incluirInativos: true });
  if (!concedidos.some((g) => g.id === grupoId)) return { ok: false, mensagem: "Grupo não autorizado." };
  const { error } = await supabase.rpc("rpc_registrar_recusa_contemplacao", {
    p_empresa_id: empresaId, p_grupo_id: grupoId, p_numero_cota: cota, p_data: data, p_modalidade: modalidade,
  });
  if (error) return { ok: false, mensagem: error.message.includes("comissão") ? error.message : "Não foi possível registrar a recusa." };
  revalidatePath("/erp/assembleias"); revalidatePath("/erp/clientes"); revalidatePath("/erp/extrato-clientes");
  return { ok: true, mensagem: "Recusa registrada. A cota voltou a concorrer normalmente." };
}

export async function desfazerRecusaContemplacaoAction(recusaId: string) {
  const { supabase, empresaId } = await requireAssembleias(true);
  const { error } = await supabase.rpc("rpc_desfazer_recusa_contemplacao", { p_empresa_id: empresaId, p_recusa_id: recusaId });
  if (error) return { ok: false, mensagem: "Não foi possível desfazer a recusa." };
  revalidatePath("/erp/assembleias"); revalidatePath("/erp/clientes"); revalidatePath("/erp/extrato-clientes");
  return { ok: true, mensagem: "Recusa desfeita." };
}

export async function fetchContemplacoesGrupoAction(grupoId: string) {
  const { supabase, empresaId } = await requireAssembleias(false);
  await assertEmpresaPodeAcessarGrupo(empresaId, grupoId);
  const { data: grupo, error } = await supabase.from("grupos_consorcio")
    .select("id, codigo_grupo, modalidade, administradora, ultima_assembleia_numero, ultima_assembleia_data, proxima_assembleia_numero, proxima_assembleia_data, contemplacoes_atualizado_em, dados_estatisticos, contemplacoes_resumo, data_primeira_assembleia, capacidade_total, quantidade_cotas_sorteio, prazo_total")
    .eq("id", grupoId).single();
  if (error) throw new Error(error.message);
  const resultados = await carregarResultados(supabase, [grupoId]);
  const ultima = Math.max(Number(grupo.ultima_assembleia_numero) || 0, ...resultados.map(a => a.assembleia_numero));
  const estatisticas = grupo.dados_estatisticos as { cotas_ativas?: number } | null;
  const ativas = estatisticas?.cotas_ativas;
  const resumo = grupo.contemplacoes_resumo as { versao?: number; sem_assembleias_realizadas?: boolean } | null;
  return {
    grupo: { ...grupo, total_cotas: resolverQuantidadeCotasGrupo(grupo), ultima_assembleia_numero: ultima, sem_assembleias_realizadas: resumo?.versao === 2 && resumo.sem_assembleias_realizadas === true, ...indicadoresContemplacoes(resultados, ultima, ativas == null ? null : Number(ativas), resumo?.versao === 2 && resumo.sem_assembleias_realizadas === true) },
    assembleias: resultados.map(({ cotas, ...a }) => ({ ...a, total_ativas: contempladasAtivas(cotas) })),
    contemplacoes: await linhasResultadoComCarteira(supabase, empresaId, resultados),
  };
}

export async function fetchContemplacoesMesAction(mesAno: string) {
  const { supabase, empresaId } = await requireAssembleias(false);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mesAno)) throw new Error("Mês/ano inválido.");
  const grupos = await listGruposAutorizadosForEmpresa(empresaId);
  const resultados = await carregarResultados(supabase, grupos.map(g => g.id), mesAno);
  return {
    contemplacoes: (await linhasResultadoComCarteira(supabase, empresaId, resultados)).map(c => ({ ...c, grupo: grupos.find(g => g.id === c.grupo_id) })),
    grupos_sem_resultado: grupos.filter(g => {
      if (resultados.some(a => a.grupo_id === g.id)) return false;
      const dados = g as typeof g & {
        contemplacoes_resumo?: { versao?: number; sem_assembleias_realizadas?: boolean } | null;
        data_primeira_assembleia?: string | null;
      };
      // Zero confirmado antes da primeira assembleia não é uma falha de coleta.
      return !(dados.contemplacoes_resumo?.versao === 2
        && dados.contemplacoes_resumo.sem_assembleias_realizadas === true
        && dados.data_primeira_assembleia
        && dados.data_primeira_assembleia.slice(0, 7) > mesAno);
    }).map(g => g.codigo_grupo),
  };
}

export async function fetchRankingContemplacaoAction(percentualAtraso = 30) {
  const { supabase, empresaId } = await requireAssembleias(false);
  if (!percentualAtrasoValido(percentualAtraso)) throw new Error("Percentual de atraso inválido.");
  const grupos = await listGruposAutorizadosForEmpresa(empresaId);
  const resultados = await carregarResultados(supabase, grupos.map(g => g.id));
  const ranking = classificarSimulacoes(grupos.map(g => {
    const dados = g as typeof g & { ultima_assembleia_numero?: number | null; dados_estatisticos?: { cotas_ativas?: number } | null };
    const rows = resultados.filter(a => a.grupo_id === g.id);
    const ultima = Math.max(Number(dados.ultima_assembleia_numero) || 0, ...rows.map(a => a.assembleia_numero));
    const ativas = dados.dados_estatisticos?.cotas_ativas;
    const indicadores = indicadoresContemplacoes(rows, ultima, ativas == null ? null : Number(ativas));
    return { id: g.id, codigo: g.codigo_grupo, ultimaAssembleia: ultima,
      assembleias: rows.map(a => ({ numero: a.assembleia_numero, cotas: a.cotas })),
      historicoCompleto: indicadores.historico_completo, cotasAEntregar: indicadores.cotas_a_entregar };
  }), percentualAtraso);
  return { ranking, percentualAtraso, gruposSemEstimativa: grupos.length - ranking.length };
}

export async function marcarStatusCotaAssembleiaAction(
  assembleiaId: string,
  cotaId: string,
  status: "cancelada" | "contemplada",
  valorCredito?: number,
) {
  if (status !== "cancelada" && status !== "contemplada") throw new Error("Situação inválida.");
  const { supabase, empresaId, usuarioId } = await requireAssembleias(true);
  const { data: assembleia, error: erroAssembleia } = await supabase
    .from("erp_assembleias_grupo").select("grupo_id,data_assembleia")
    .eq("empresa_id", empresaId).eq("id", assembleiaId).maybeSingle();
  if (erroAssembleia) throw new Error(erroAssembleia.message);
  if (!assembleia) throw new Error("Assembleia não encontrada.");
  const concedidos = await listGruposAutorizadosForEmpresa(empresaId, { incluirInativos: true });
  if (!concedidos.some((grupo) => grupo.id === assembleia.grupo_id)) {
    throw new Error("Grupo não autorizado para a empresa.");
  }
  const { data: cota, error: erroCota } = await supabase
    .from("cotas_definitivas").select("id,status,contemplada")
    .eq("empresa_id", empresaId).eq("grupo_id", assembleia.grupo_id).eq("id", cotaId).maybeSingle();
  if (erroCota) throw new Error(erroCota.message);
  if (!cota) throw new Error("Cota não encontrada para este grupo.");
  if (cota.status === "cancelada" || cota.status === "contemplada" || cota.contemplada) {
    throw new Error("A cota já está cancelada ou contemplada.");
  }

  if (status === "contemplada") {
    if (valorCredito == null || !Number.isFinite(valorCredito) || valorCredito <= 0) {
      return { ok: false, mensagem: "Informe o valor atualizado do crédito." };
    }
    const { error } = await supabase.rpc("rpc_marcar_cota_contemplada", {
      p_empresa_id: empresaId,
      p_cota_id: cotaId,
      p_data: assembleia.data_assembleia,
      p_tipo: "SORTEIO",
      p_valor_credito: valorCredito,
      p_observacao: "Registrada em Assembleias e Pedras",
      p_idempotency_key: `contemplacao:${cotaId}`,
    });
    if (error) {
      console.error("Erro ao registrar contemplação da assembleia", error.code, error.message);
      return { ok: false, mensagem: "O ERP não conseguiu registrar a contemplação. Confira os dados da cota e tente novamente." };
    }
    revalidatePath("/erp/clientes");
    revalidatePath("/erp/comissoes");
  } else {
    await registrarStatusOperacionalCota({ empresaId, usuarioId, cotaId, status, tela: "Assembleias e Pedras", statusAnterior: cota.status });
  }
  revalidatePath("/erp/assembleias");
  revalidatePath("/erp/lances");
  revalidatePath("/erp/vendas");
  refresh();
  return { ok: true };
}