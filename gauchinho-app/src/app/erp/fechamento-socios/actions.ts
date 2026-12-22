"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireErpRouteAccess } from "@/lib/erp/erp-acesso-server";
import { requireTenantPermission } from "@/lib/tenant/context";
import { carregarDadosContaCorrenteSocios } from "@/app/erp/conta-corrente-socios/actions";
import { calcularFechamentoSocios, type FechamentoCalculado } from "@/lib/gestao/fechamento-socios";
import { calcularResultadoMensalSocios } from "@/lib/gestao/resultado-mensal-socios";
import { calcularComissaoRecebida, calcularTransferenciasSocio } from "@/lib/gestao/comissao-recebida-socio";
import { lerFiscalParticipante } from "@/lib/erp/comissoes-fiscal-extrato";
import { obterHojeCuiaba } from "@/lib/erp/conta-corrente-periodos";
import { carregarDuplicidadesEmpresa } from "@/lib/financeiro/contas-duplicadas-server";
import type { FechamentoSimplesEntrada } from "@/lib/gestao/fechamento-simples";

const numero = (valor: unknown) => Number(valor || 0);
const arredondar = (valor: number) => Math.round(valor * 100) / 100;

async function lerContasFechamento(admin: ReturnType<typeof createAdminClient>, empresaId: string) {
  const consultar = () => admin.from("financeiro_contas_pagar")
    .select("id,descricao,fornecedor,valor,status,pago_em,vencimento,pago_pessoalmente,socio_pagador_usuario_id,observacao,retirar_reserva_impostos,centro_custo_id,conta_bancaria_id,caixa_movimento_id,comprovante_url,nota_fiscal_nome")
    .eq("empresa_id", empresaId).is("excluida_em", null).in("status", ["aberta", "paga"])
    .order("id");
  const contas: NonNullable<Awaited<ReturnType<typeof consultar>>["data"]> = [];
  const lote = 500;
  for (let inicio = 0; ; inicio += lote) {
    const { data, error } = await consultar().range(inicio, inicio + lote - 1);
    if (error) throw new Error(`Não foi possível consultar as contas do fechamento: ${error.message}`);
    contas.push(...data);
    if (data.length < lote) return contas;
  }
}

async function lerMovimentosFechamento(admin: ReturnType<typeof createAdminClient>, empresaId: string) {
  const consultar = () => admin.from("financeiro_conta_movimentos")
    .select("id,valor,data_movimento,tipo,categoria,descricao,conta_bancaria_id,pagamento_id,transferencia_conta_id,caixa_movimento_id")
    .eq("empresa_id", empresaId).order("id");
  const movimentos: NonNullable<Awaited<ReturnType<typeof consultar>>["data"]> = [];
  const lote = 500;
  for (let inicio = 0; ; inicio += lote) {
    const { data, error } = await consultar().range(inicio, inicio + lote - 1);
    if (error) throw new Error(`Não foi possível consultar os movimentos do fechamento: ${error.message}`);
    movimentos.push(...data);
    if (data.length < lote) return { data: movimentos, error: null };
  }
}

export type PainelFechamento = {
  duplicidades?: { contasIds: string[]; grupos: number };
  inicio: string;
  hoje: string;
  despesasPagas: number;
  quantidadePagas: number;
  contasAbertas: Array<{ id: string; descricao: string; vencimento: string; valor: number }>;
  despesasEmpresaSemSaida: number;
  quantidadeDespesasSemSaida: number;
  saldoAposDespesasPendentes: number;
  impostosPagos: number;
  impostosPagosDetalhes: Array<{ id: string; descricao: string; fornecedor: string | null; pagoEm: string; vencimento: string; centroId: string | null; centroNome: string; contaBancariaId: string | null; pagoPessoalmente: boolean; socioPagadorUsuarioId: string | null; observacao: string | null; comprovanteUrl: string | null; comprovanteNome: string | null; valor: number }>;
  reservaImpostos: number;
  contasEmpresa: Array<{ id: string; nome: string }>;
  centrosCusto: Array<{ id: string; nome: string }>;
  repassesRecebidos: number;
  repassesDetalhes: Array<{ id: string; data: string; descricao: string; valor: number }>;
  margemConsultores: number;
  receitasEventos: number;
  receitasEventosDetalhes: Array<{ id: string; data: string; descricao: string; valor: number }>;
  resultadosMensais: ReturnType<typeof calcularResultadoMensalSocios>;
  movimentosEmpresa: Array<{ id: string; data: string; descricao: string; categoria: string; tipo: "ENTRADA" | "SAIDA"; valor: number }>;
  comissoesConsultores: number;
  comissoesPorPessoa: Array<{ nome: string; papel: "SOCIO" | "CONSULTOR"; recebidaNoCaixa: number; reservada: number }>;
  despesasPorMes: Array<{ mes: string; total: number; itens: Array<{ id: string; descricao: string; fornecedor: string | null; pagoEm: string; vencimento: string; centroId: string | null; centroNome: string; contaBancariaId: string | null; pagoPessoalmente: boolean; socioPagadorUsuarioId: string | null; observacao: string | null; comprovanteUrl: string | null; comprovanteNome: string | null; valor: number; semSaida: boolean }>; categorias: Array<{ centroId: string | null; nome: string; gasto: number; teto: number | null; variacao: number | null }> }>;
  desempenhoConsultores: Array<{ mes: string; consultoresAtivos: number; novosConsultores: number; vendas: number; creditoVendido: number; repassesGerados: number }>;
  metasComerciais: { consultores: number; vendas: number; credito: number };
  bancoEmpresa: { id: string; nome: string; saldoSistema: number } | null;
  socios: Array<{ id: string; nome: string; percentual: number; comissaoGuardada: number; transferenciasRealizadas: number; impostoGerado: number; comissaoGuardadaMensal: Array<{ competencia: string; valor: number; itens: Array<{ descricao: string; cliente: string; valor: number; status: string }> }>; comissaoFuturaMensal: Array<{ competencia: string; valor: number; itens: Array<{ descricao: string; cliente: string; valor: number; status: string }> }>; adiantamentoPessoal: number; saldoAnterior: number }>;
  bloqueios: string[];
  fechamentos: Array<{ id: string; periodo_inicio: string; periodo_fim: string; created_at: string; demonstrativo: FechamentoCalculado }>;
  simples: FechamentoSimplesEntrada;
  impostos: { retido: number; pago: number; saldo: number; aPagarLancado: number; guias: Array<{ id: string; descricao: string; valor: number; vencimento: string; pagoEm: string }> };
  despesasSimples: Record<string, Array<{ id: string; descricao: string; fornecedor: string | null; valor: number; data: string; centro: string; quemPagou: string; imposto: boolean }>>;
};

async function lerPainel(): Promise<PainelFechamento> {
  const { empresaAtiva } = await requireErpRouteAccess("conta-corrente-socios");
  const admin = createAdminClient();
  const [sociosRes, contas, centrosRes, pagamentosRes, participantesRes, recebimentosRes,
    movimentosRes, bancosRes, saldosRes, cortesRes, dadosSocios, ledgerRes, recebimentoItensRes,
    previsoesFranquiaRes, previsoesParticipantesRes, vendasRes, metasRes, duplicidades] = await Promise.all([
    admin.from("empresa_socios").select("id,usuario_id,nome,percentual_participacao,ativo").eq("empresa_id", empresaAtiva.id).eq("ativo", true),
    lerContasFechamento(admin, empresaAtiva.id),
    admin.from("financeiro_centros_custo").select("id,nome,descontado_comissao,limite_mensal").eq("empresa_id", empresaAtiva.id),
    admin.from("financeiro_pagamentos").select("id,participante_comercial_id,valor_liquido,data_pagamento,status").eq("empresa_id", empresaAtiva.id),
    admin.from("participantes_comerciais").select("id,usuario_id,nome,status,data_entrada,created_at").eq("empresa_id", empresaAtiva.id),
    admin.from("financeiro_recebimentos").select("id,valor_total,data_recebimento,status,observacoes").eq("empresa_id", empresaAtiva.id).eq("status", "confirmado"),
    lerMovimentosFechamento(admin, empresaAtiva.id),
    admin.from("financeiro_contas_bancarias").select("id,nome,ativo,participante_comercial_id").eq("empresa_id", empresaAtiva.id),
    admin.from("financeiro_contas_saldos").select("id,saldo_atual").eq("empresa_id", empresaAtiva.id),
    admin.from("financeiro_fechamentos_socios_cortes").select("id,periodo_inicio,periodo_fim,created_at,demonstrativo").eq("empresa_id", empresaAtiva.id).order("periodo_fim", { ascending: false }).limit(24),
    carregarDadosContaCorrenteSocios({ socioId: "todos" }),
    admin.from("socio_conta_corrente_movimentos").select("socio_id,valor,origem_tipo,estornado,data_movimento").eq("empresa_id", empresaAtiva.id),
    admin.from("financeiro_recebimento_itens").select("recebimento_id,previsao_franquia_id,valor_liquidado,recebimento:financeiro_recebimentos!inner(empresa_id)").eq("recebimento.empresa_id", empresaAtiva.id),
    admin.from("comissao_previsoes_franquia").select("id,venda_id,valor_previsto,valor_imposto").eq("empresa_id", empresaAtiva.id),
    admin.from("comissao_previsoes_participantes").select("id,venda_id,previsao_franquia_id,participante_comercial_id,competencia,nome_etapa,valor_previsto,valor_pago,status,snapshot_regra").eq("empresa_id", empresaAtiva.id).neq("status", "cancelada"),
    admin.from("vendas").select("id,participante_comercial_id,cliente_nome,valor_credito,status,data_venda").eq("empresa_id", empresaAtiva.id),
    admin.from("metas_comerciais").select("indicador,valor_meta,data_inicio,data_fim").eq("empresa_id", empresaAtiva.id).eq("alvo_tipo", "empresa"),
    carregarDuplicidadesEmpresa(admin, empresaAtiva.id),
  ]);
  const erro = [sociosRes, centrosRes, pagamentosRes, participantesRes,
    recebimentosRes, movimentosRes, bancosRes, saldosRes, cortesRes, ledgerRes, recebimentoItensRes,
    previsoesFranquiaRes, previsoesParticipantesRes, vendasRes, metasRes].find((res) => res.error);
  if (erro?.error) throw new Error(`Não foi possível conferir o fechamento: ${erro.error.message}`);

  const pagamentosConfirmados = (pagamentosRes.data || []).filter((p) => p.status === "confirmado");
  const hoje = obterHojeCuiaba();
  const cortes = (cortesRes.data || []) as Array<{ id: string; periodo_inicio: string; periodo_fim: string; created_at: string; demonstrativo: FechamentoCalculado }>;
  const ultimo = cortes[0];
  const contasPagas = contas.filter((c) => c.status === "paga" && c.pago_em);
  const datas = [
    ...contasPagas.map((c) => c.pago_em!),
    ...(recebimentosRes.data || []).map((r) => r.data_recebimento),
    ...pagamentosConfirmados.map((p) => p.data_pagamento),
    ...(movimentosRes.data || []).map((m) => m.data_movimento),
  ].filter(Boolean).sort();
  const inicioProximo = ultimo ? new Date(Date.parse(`${ultimo.periodo_fim}T12:00:00Z`) + 86400000).toISOString().slice(0, 10) : (datas[0] || hoje);
  const centrosFiscal = new Set((centrosRes.data || []).filter((c) => c.descontado_comissao).map((c) => c.id));
  const centros = new Map((centrosRes.data || []).map((c) => [c.id, { nome: c.nome || "Sem categoria", teto: c.limite_mensal === null ? null : numero(c.limite_mensal) }]));
  const contasPeriodo = contasPagas.filter((c) => c.pago_em! >= inicioProximo && c.pago_em! <= hoje);
  const operacionais = contasPeriodo.filter((c) => !c.retirar_reserva_impostos && !centrosFiscal.has(c.centro_custo_id));
  const impostosPagosDetalhes = contasPeriodo.filter((c) => c.retirar_reserva_impostos).map((conta) => ({
    id: conta.id,
    descricao: conta.descricao,
    fornecedor: conta.fornecedor || null,
    pagoEm: conta.pago_em!,
    vencimento: conta.vencimento,
    centroId: conta.centro_custo_id || null,
    centroNome: centros.get(conta.centro_custo_id)?.nome || "Impostos",
    contaBancariaId: conta.conta_bancaria_id || null,
    pagoPessoalmente: conta.pago_pessoalmente,
    socioPagadorUsuarioId: conta.socio_pagador_usuario_id || null,
    observacao: conta.observacao || null,
    comprovanteUrl: conta.comprovante_url || null,
    comprovanteNome: conta.nota_fiscal_nome || null,
    valor: arredondar(numero(conta.valor)),
  })).sort((a, b) => a.pagoEm.localeCompare(b.pagoEm));
  const despesasEmpresaSemSaida = contasPeriodo.filter((c) => !c.pago_pessoalmente && !c.caixa_movimento_id);
  const participantes = new Map((participantesRes.data || []).map((p) => [p.id, p.usuario_id]));
  const socios = (sociosRes.data || []).map((s) => {
    const nome = String(s.nome);
    // Crédito nasce do recebimento vinculado, independentemente de baixa/conferência.
    const comissaoGuardada = 0;
    const contasDoSocio = new Set((bancosRes.data || []).filter((b) => b.participante_comercial_id && participantes.get(b.participante_comercial_id) === s.usuario_id).map((b) => b.id));
    const contasEmpresa = new Set((bancosRes.data || []).filter((b) => !b.participante_comercial_id && /empresa/i.test(b.nome)).map((b) => b.id));
    const transferenciasRealizadas = calcularTransferenciasSocio({
      inicio: inicioProximo, fim: hoje, contasDoSocio, contasEmpresa,
      pagamentosDoSocio: new Set((pagamentosRes.data || []).filter((p) => s.usuario_id && participantes.get(p.participante_comercial_id) === s.usuario_id).map((p) => p.id)),
      movimentos: movimentosRes.data || [],
    });
    const adiantamentoPessoal = operacionais
      .filter((c) => c.pago_pessoalmente && c.socio_pagador_usuario_id === s.usuario_id)
      .reduce((soma, c) => soma + numero(c.valor), 0)
      + (ledgerRes.data || []).filter((m) => !m.estornado && m.socio_id === s.id && m.origem_tipo === "aporte_dinheiro_proprio" && m.data_movimento >= inicioProximo && m.data_movimento <= hoje)
        .reduce((soma, m) => soma + numero(m.valor), 0);
    const anterior = ultimo?.demonstrativo?.socios?.find((item) => item.id === s.id);
    const saldoAnterior = arredondar(numero(anterior?.ficouNaEmpresa) - numero(anterior?.faltaCobrir));
    return { id: s.id, nome, impostoGerado: 0, percentual: numero(s.percentual_participacao), transferenciasRealizadas: arredondar(transferenciasRealizadas), comissaoGuardada: arredondar(comissaoGuardada), comissaoGuardadaMensal: [] as Array<{ competencia: string; valor: number; itens: Array<{ descricao: string; cliente: string; valor: number; status: string }> }>, comissaoFuturaMensal: [] as Array<{ competencia: string; valor: number; itens: Array<{ descricao: string; cliente: string; valor: number; status: string }> }>, adiantamentoPessoal: arredondar(adiantamentoPessoal), saldoAnterior };
  });
  const banco = (bancosRes.data || []).find((b) => b.ativo && /empresa/i.test(b.nome)) || null;
  const saldoBanco = (saldosRes.data || []).find((s) => s.id === banco?.id);
  const recebidos = (recebimentosRes.data || []).filter((r) => r.data_recebimento >= inicioProximo && r.data_recebimento <= hoje)
    .reduce((soma, r) => soma + numero(r.valor_total), 0);
  const entradas = (movimentosRes.data || []).filter((m) => m.data_movimento >= inicioProximo && m.data_movimento <= hoje && m.tipo === "ENTRADA" && m.categoria === "REPASSE_ADMINISTRADORA")
    .reduce((soma, m) => soma + numero(m.valor), 0);
  const bloqueios: string[] = [];
  if (!banco) bloqueios.push("Identificar a conta bancária da empresa.");
  if (dadosSocios.reservaImpostosControle.saldoReserva < 0) bloqueios.push("A reserva de impostos está negativa; concilie as guias e retenções.");
  if (Math.abs(recebidos - entradas) > 0.01) bloqueios.push(`Conciliar repasses: recebimentos ${arredondar(recebidos)} e entradas na conta ${arredondar(entradas)} não batem.`);
  const saldoSistemaBanco = numero(saldoBanco?.saldo_atual);
  const totalSemSaida = arredondar(despesasEmpresaSemSaida.reduce((soma, conta) => soma + numero(conta.valor), 0));
  if (despesasEmpresaSemSaida.length) bloqueios.push(`Conciliar ${despesasEmpresaSemSaida.length} contas pagas pela empresa (${totalSemSaida}) sem saída vinculada no caixa. O saldo bancário exibido ainda não é confiável.`);
  const outrosPessoais = socios.filter((s) => /eroni/i.test(s.nome) && s.adiantamentoPessoal > 0);
  if (outrosPessoais.length) bloqueios.push("Corrigir as contas lançadas como dinheiro pessoal de Eroni; o titular informou que saíram da empresa.");
  if (dadosSocios.historicoClassificacao.classificadoFernandoComissao > 0 && !ultimo) bloqueios.push("Reverter a classificação histórica de R$ 9.300 para não duplicar o direito de Fernando.");
  if (inicioProximo > hoje) bloqueios.push("O período seguinte ainda não começou.");
  const recebimentosConfirmados = (recebimentosRes.data || []).filter((r) => r.data_recebimento >= inicioProximo && r.data_recebimento <= hoje);
  const mesPorRecebimento = new Map(recebimentosConfirmados.map((r) => [r.id, r.data_recebimento.slice(0, 7)]));
  const previsoesFranquia = new Map((previsoesFranquiaRes.data || []).map((p) => [p.id, p]));
  const vendas = new Map((vendasRes.data || []).map((v) => [v.id, v]));
  const sociosUsuarios = new Set((sociosRes.data || []).map((s) => s.usuario_id));
  const previsoesParticipantes = new Map<string, Array<{ participante_comercial_id: string; valor_previsto: number }>>();
  for (const previsao of previsoesParticipantesRes.data || []) {
    const itens = previsoesParticipantes.get(previsao.previsao_franquia_id) || [];
    itens.push({ participante_comercial_id: previsao.participante_comercial_id, valor_previsto: numero(previsao.valor_previsto) });
    previsoesParticipantes.set(previsao.previsao_franquia_id, itens);
  }
  const competenciaAtual = hoje.slice(0, 7);
  for (const socio of socios) {
    const porMesGuardado = new Map<string, { valor: number; itens: Array<{ descricao: string; cliente: string; valor: number; status: string }> }>();
    const usuarioSocio = (sociosRes.data || []).find((item) => item.id === socio.id)?.usuario_id;
    for (const item of recebimentoItensRes.data || []) {
      const recebimento = recebimentosConfirmados.find((r) => r.id === item.recebimento_id);
      const franquia = previsoesFranquia.get(item.previsao_franquia_id);
      if (!recebimento || !franquia) continue;
      for (const previsao of previsoesParticipantesRes.data || []) {
        if (previsao.previsao_franquia_id !== franquia.id || !usuarioSocio || participantes.get(previsao.participante_comercial_id) !== usuarioSocio) continue;
        const valor = calcularComissaoRecebida(numero(previsao.valor_previsto), numero(franquia.valor_previsto), numero(item.valor_liquidado));
        const fiscal = lerFiscalParticipante(previsao.snapshot_regra);
        socio.impostoGerado += calcularComissaoRecebida(numero(fiscal?.imposto), numero(franquia.valor_previsto), numero(item.valor_liquidado));
        const competencia = recebimento.data_recebimento.slice(0, 7);
        const atual = porMesGuardado.get(competencia) || { valor: 0, itens: [] };
        atual.valor += valor;
        atual.itens.push({ descricao: previsao.nome_etapa || "Comissão de repasse recebido", cliente: vendas.get(previsao.venda_id)?.cliente_nome || "Cliente não informado", valor, status: "recebida na empresa, conferida ou não" });
        porMesGuardado.set(competencia, atual);
      }
    }
    socio.impostoGerado = arredondar(socio.impostoGerado);
    socio.comissaoGuardada = arredondar(Array.from(porMesGuardado.values()).reduce((soma, mes) => soma + mes.valor, 0));
    socio.comissaoGuardadaMensal = Array.from(porMesGuardado, ([competencia, item]) => ({ competencia, valor: arredondar(item.valor), itens: item.itens })).sort((a, b) => a.competencia.localeCompare(b.competencia));
    const porMesFuturo = new Map<string, { valor: number; itens: Array<{ descricao: string; cliente: string; valor: number; status: string }> }>();
    for (const previsao of previsoesParticipantesRes.data || []) {
      if (previsao.competencia < competenciaAtual || participantes.get(previsao.participante_comercial_id) !== (sociosRes.data || []).find((item) => item.id === socio.id)?.usuario_id) continue;
      const franquia = previsoesFranquia.get(previsao.previsao_franquia_id);
      const idsConfirmados = new Set((recebimentosRes.data || []).filter((r) => r.data_recebimento <= hoje).map((r) => r.id));
      const recebido = (recebimentoItensRes.data || []).filter((i) => i.previsao_franquia_id === previsao.previsao_franquia_id && idsConfirmados.has(i.recebimento_id)).reduce((soma, i) => soma + numero(i.valor_liquidado), 0);
      const disponivel = Math.max(0, numero(previsao.valor_previsto) - Math.max(numero(previsao.valor_pago), calcularComissaoRecebida(numero(previsao.valor_previsto), numero(franquia?.valor_previsto), recebido)));
      if (disponivel > 0) {
        const atual = porMesFuturo.get(previsao.competencia) || { valor: 0, itens: [] };
        atual.valor += disponivel;
        const venda = vendas.get(previsao.venda_id);
        atual.itens.push({ descricao: previsao.nome_etapa || "Etapa da comissão", cliente: venda?.cliente_nome || "Cliente não informado", valor: arredondar(disponivel), status: previsao.status });
        porMesFuturo.set(previsao.competencia, atual);
      }
    }
    socio.comissaoFuturaMensal = Array.from(porMesFuturo, ([competencia, item]) => ({ competencia, valor: arredondar(item.valor), itens: item.itens })).sort((a, b) => a.competencia.localeCompare(b.competencia));
  }
  let margemConsultores = 0;
  let comissoesConsultores = 0;
  const comissoesPorPessoa = new Map<string, { nome: string; papel: "SOCIO" | "CONSULTOR"; recebidaNoCaixa: number; reservada: number }>();
  const adicionarComissao = (participanteId: string, recebidaNoCaixa: number, reservada: number) => {
    const participante = (participantesRes.data || []).find((p) => p.id === participanteId);
    if (!participante) return;
    const papel: "SOCIO" | "CONSULTOR" = sociosUsuarios.has(participante.usuario_id) ? "SOCIO" : "CONSULTOR";
    const atual = comissoesPorPessoa.get(participanteId) || { nome: participante.nome || "Participante", papel, recebidaNoCaixa: 0, reservada: 0 };
    atual.recebidaNoCaixa += recebidaNoCaixa;
    atual.reservada += reservada;
    comissoesPorPessoa.set(participanteId, atual);
  };
  for (const pagamento of pagamentosConfirmados) {
    if (pagamento.data_pagamento >= inicioProximo && pagamento.data_pagamento <= hoje && !sociosUsuarios.has(participantes.get(pagamento.participante_comercial_id)!)) {
      adicionarComissao(pagamento.participante_comercial_id, numero(pagamento.valor_liquido), 0);
    }
  }
  for (const item of recebimentoItensRes.data || []) {
    const mes = mesPorRecebimento.get(item.recebimento_id);
    if (!mes) continue;
    const previsao = previsoesFranquia.get(item.previsao_franquia_id);
    if (!previsao) continue;
    const participanteVenda = vendas.get(previsao.venda_id)?.participante_comercial_id;
    const usuarioVenda = participanteVenda ? participantes.get(participanteVenda) : null;
    if (usuarioVenda && sociosUsuarios.has(usuarioVenda)) {
      for (const p of previsoesParticipantes.get(previsao.id) || []) {
        adicionarComissao(p.participante_comercial_id, calcularComissaoRecebida(p.valor_previsto, numero(previsao.valor_previsto), numero(item.valor_liquidado)), 0);
      }
      continue;
    }
    const valorItem = numero(item.valor_liquidado);
    const base = numero(previsao.valor_previsto) || valorItem;
    const proporcao = base > 0 ? valorItem / base : 1;
    const imposto = numero(previsao.valor_imposto) * proporcao;
    const comissao = (previsoesParticipantes.get(previsao.id) || [])
      .reduce((soma, p) => soma + p.valor_previsto * proporcao, 0);
    for (const comissaoParticipante of previsoesParticipantes.get(previsao.id) || []) {
      adicionarComissao(comissaoParticipante.participante_comercial_id, 0, comissaoParticipante.valor_previsto * proporcao);
    }
    comissoesConsultores += comissao;
    const margem = valorItem - imposto - comissao;
    margemConsultores += margem;
  }
  const receitasEventos = (movimentosRes.data || [])
    .filter((m) => m.tipo === "ENTRADA" && m.categoria === "RECEITA_EVENTO" && m.data_movimento >= inicioProximo && m.data_movimento <= hoje)
    .reduce((soma, m) => soma + numero(m.valor), 0);
  const repassesDetalhes = recebimentosConfirmados.map((recebimento) => ({
    id: recebimento.id,
    data: recebimento.data_recebimento,
    descricao: recebimento.observacoes || "Repasse recebido da Racon",
    valor: arredondar(numero(recebimento.valor_total)),
  })).sort((a, b) => a.data.localeCompare(b.data));
  const receitasEventosDetalhes = (movimentosRes.data || [])
    .filter((movimento) => movimento.tipo === "ENTRADA" && movimento.categoria === "RECEITA_EVENTO" && movimento.data_movimento >= inicioProximo && movimento.data_movimento <= hoje)
    .map((movimento) => ({ id: movimento.id, data: movimento.data_movimento, descricao: movimento.descricao || "Receita de evento", valor: arredondar(numero(movimento.valor)) }))
    .sort((a, b) => a.data.localeCompare(b.data));
  const contasBancariasEmpresa = new Set((bancosRes.data || [])
    .filter((conta) => !conta.participante_comercial_id)
    .map((conta) => conta.id));
  const movimentosBancariosEmpresa = (movimentosRes.data || [])
    .filter((movimento) => contasBancariasEmpresa.has(movimento.conta_bancaria_id));
  const pagamentosFiscais = contasPagas.filter((conta) =>
    conta.retirar_reserva_impostos || centrosFiscal.has(conta.centro_custo_id));
  const quadro = [...(sociosRes.data || [])]
    .sort((a, b) => a.nome.localeCompare(b.nome) || a.id.localeCompare(b.id))
    .map((socio) => ({
      id: socio.id,
      nome: socio.nome,
      percentual: numero(socio.percentual_participacao),
    }));
  const resultadosMensais = calcularResultadoMensalSocios(
    movimentosBancariosEmpresa,
    pagamentosFiscais,
    quadro,
    inicioProximo,
    hoje,
  );
  const movimentosEmpresa = (movimentosRes.data || [])
    .filter((movimento) => movimento.data_movimento >= inicioProximo && movimento.data_movimento <= hoje)
    .map((movimento) => ({ id: movimento.id, data: movimento.data_movimento, descricao: movimento.descricao || movimento.categoria.replaceAll("_", " "), categoria: movimento.categoria, tipo: movimento.tipo as "ENTRADA" | "SAIDA", valor: arredondar(numero(movimento.valor)) }))
    .sort((a, b) => a.data.localeCompare(b.data));
  const historicoOperacional = contasPagas.filter((c) => c.pago_em! <= hoje && !c.retirar_reserva_impostos && !centrosFiscal.has(c.centro_custo_id));
  const porMes = new Map<string, Map<string, { centroId: string | null; gasto: number }>>();
  for (const conta of historicoOperacional) {
    const mes = conta.pago_em!.slice(0, 7);
    const categorias = porMes.get(mes) || new Map<string, { centroId: string | null; gasto: number }>();
    const centro = centros.get(conta.centro_custo_id)?.nome || "Sem categoria";
    const atual = categorias.get(centro);
    categorias.set(centro, { centroId: conta.centro_custo_id || null, gasto: numero(atual?.gasto) + numero(conta.valor) });
    porMes.set(mes, categorias);
  }
  const mesesDespesa = Array.from(porMes.keys()).sort();
  const despesasPorMes = mesesDespesa.map((mes, indice) => {
    const anterior = indice ? porMes.get(mesesDespesa[indice - 1]) : undefined;
    const categorias = Array.from(porMes.get(mes) || []).map(([nome, item]) => {
      const anteriorGasto = numero(anterior?.get(nome)?.gasto);
      return { centroId: item.centroId, nome, gasto: arredondar(item.gasto), teto: Array.from(centros.values()).find((c) => c.nome === nome)?.teto ?? null, variacao: indice ? arredondar(item.gasto - anteriorGasto) : null };
    }).sort((a, b) => b.gasto - a.gasto);
    const itens = historicoOperacional.filter((conta) => conta.pago_em?.slice(0, 7) === mes).map((conta) => ({ id: conta.id, descricao: conta.descricao, fornecedor: conta.fornecedor || null, pagoEm: conta.pago_em!, vencimento: conta.vencimento, centroId: conta.centro_custo_id || null, centroNome: centros.get(conta.centro_custo_id)?.nome || "Sem categoria", contaBancariaId: conta.conta_bancaria_id || null, pagoPessoalmente: conta.pago_pessoalmente, socioPagadorUsuarioId: conta.socio_pagador_usuario_id || null, observacao: conta.observacao || null, comprovanteUrl: conta.comprovante_url || null, comprovanteNome: conta.nota_fiscal_nome || null, valor: arredondar(numero(conta.valor)), semSaida: !conta.pago_pessoalmente && !conta.caixa_movimento_id })).sort((a, b) => a.pagoEm.localeCompare(b.pagoEm) || a.descricao.localeCompare(b.descricao));
    return { mes, total: arredondar(categorias.reduce((soma, categoria) => soma + categoria.gasto, 0)), itens, categorias };
  });
  const mesesComercial = new Set<string>();
  const mesEntrada = (participante: { data_entrada: string | null; created_at: string | null }) => String(participante.data_entrada || participante.created_at || "").slice(0, 7);
  for (const participante of participantesRes.data || []) if (mesEntrada(participante)) mesesComercial.add(mesEntrada(participante));
  for (const venda of vendasRes.data || []) if (venda.data_venda) mesesComercial.add(String(venda.data_venda).slice(0, 7));
  for (const recebimento of recebimentosRes.data || []) if (recebimento.data_recebimento) mesesComercial.add(String(recebimento.data_recebimento).slice(0, 7));
  const valorRepassePorRecebimento = new Map((recebimentosRes.data || []).map((r) => [r.id, 0]));
  for (const item of recebimentoItensRes.data || []) valorRepassePorRecebimento.set(item.recebimento_id, numero(valorRepassePorRecebimento.get(item.recebimento_id)) + numero(item.valor_liquidado));
  const desempenhoConsultores = Array.from(mesesComercial).sort().map((mes) => {
    const participantesAteMes = (participantesRes.data || []).filter((p) => mesEntrada(p) <= mes && p.status === "ATIVO").length;
    const novos = (participantesRes.data || []).filter((p) => mesEntrada(p) === mes).length;
    const vendasMes = (vendasRes.data || []).filter((v) => v.status !== "cancelada" && String(v.data_venda || "").slice(0, 7) === mes);
    const repasses = (recebimentosRes.data || []).filter((r) => String(r.data_recebimento || "").slice(0, 7) === mes).reduce((soma, r) => soma + numero(valorRepassePorRecebimento.get(r.id)), 0);
    return { mes, consultoresAtivos: participantesAteMes, novosConsultores: novos, vendas: vendasMes.length, creditoVendido: arredondar(vendasMes.reduce((soma, venda) => soma + numero(venda.valor_credito), 0)), repassesGerados: arredondar(repasses) };
  });
  const categoriasEntradaSimples = new Set(["REPASSE_ADMINISTRADORA", "RECEITA_DIVERSA", "RECEITA_EVENTO"]);
  const mesesSimples = new Map<string, FechamentoSimplesEntrada["meses"][number]>();
  const mesSimples = (mes: string) => {
    const atual = mesesSimples.get(mes) || { mes, entrou: 0, saiuEmpresa: 0, pagoBolso: {}, comissao: {} };
    mesesSimples.set(mes, atual);
    return atual;
  };
  for (const movimento of movimentosBancariosEmpresa) {
    if (movimento.data_movimento < inicioProximo || movimento.data_movimento > hoje) continue;
    if (movimento.tipo === "ENTRADA" && categoriasEntradaSimples.has(movimento.categoria)) mesSimples(movimento.data_movimento.slice(0, 7)).entrou += numero(movimento.valor);
    if (movimento.tipo === "SAIDA" && movimento.categoria === "DESPESA") mesSimples(movimento.data_movimento.slice(0, 7)).saiuEmpresa += numero(movimento.valor);
  }
  const socioPorUsuario = new Map((sociosRes.data || []).map((socio) => [socio.usuario_id, socio.id]));
  for (const conta of contasPagas) {
    const socioId = conta.pago_pessoalmente ? socioPorUsuario.get(conta.socio_pagador_usuario_id) : undefined;
    if (!socioId || conta.pago_em! < inicioProximo || conta.pago_em! > hoje) continue;
    const mes = mesSimples(conta.pago_em!.slice(0, 7));
    mes.pagoBolso[socioId] = numero(mes.pagoBolso[socioId]) + numero(conta.valor);
  }
  for (const socio of socios) {
    for (const item of socio.comissaoGuardadaMensal) {
      const mes = mesSimples(item.competencia);
      mes.comissao[socio.id] = numero(mes.comissao[socio.id]) + item.valor;
    }
  }
  const nomeSocioPorUsuario = new Map((sociosRes.data || []).map((socio) => [socio.usuario_id, String(socio.nome)]));
  const despesasSimples: PainelFechamento["despesasSimples"] = {};
  for (const conta of contasPagas) {
    if (conta.pago_em! < inicioProximo || conta.pago_em! > hoje) continue;
    const mes = conta.pago_em!.slice(0, 7);
    (despesasSimples[mes] ||= []).push({
      id: conta.id,
      descricao: conta.descricao,
      fornecedor: conta.fornecedor || null,
      valor: arredondar(numero(conta.valor)),
      data: conta.pago_em!,
      centro: centros.get(conta.centro_custo_id)?.nome || "Sem categoria",
      quemPagou: conta.pago_pessoalmente ? `Do bolso de ${nomeSocioPorUsuario.get(conta.socio_pagador_usuario_id) || "sócio"}` : "Empresa",
      imposto: Boolean(conta.retirar_reserva_impostos || centrosFiscal.has(conta.centro_custo_id)),
    });
  }
  for (const itens of Object.values(despesasSimples)) itens.sort((x, y) => x.data.localeCompare(y.data) || x.descricao.localeCompare(y.descricao));
  const simples: FechamentoSimplesEntrada = {
    socios: quadro,
    meses: Array.from(mesesSimples.values()).sort((a, b) => a.mes.localeCompare(b.mes)),
    reservaImpostos: Math.max(0, numero(dadosSocios.reservaImpostosControle.saldoReserva)),
    reservaConsultores: arredondar(Array.from(comissoesPorPessoa.values()).filter((item) => item.papel === "CONSULTOR").reduce((soma, item) => soma + item.reservada, 0)),
    retiradas: Object.fromEntries(socios.map((socio) => [socio.id, socio.transferenciasRealizadas])),
  };
  const inicioMes = `${hoje.slice(0, 7)}-01`;
  const metasAtuais = (metasRes.data || []).filter((meta) => meta.data_inicio <= hoje && meta.data_fim >= inicioMes);
  const meta = (indicador: string) => numero(metasAtuais.find((item) => item.indicador === indicador)?.valor_meta);
  return {
    inicio: inicioProximo, hoje,
    despesasPagas: arredondar(operacionais.reduce((soma, c) => soma + numero(c.valor), 0)),
    quantidadePagas: operacionais.length,
    contasAbertas: contas.filter((conta) => conta.status === "aberta")
      .map(({ id, descricao, vencimento, valor }) => ({ id, descricao, vencimento, valor: numero(valor) }))
      .sort((a, b) => a.vencimento.localeCompare(b.vencimento) || a.descricao.localeCompare(b.descricao)),
    despesasEmpresaSemSaida: totalSemSaida,
    quantidadeDespesasSemSaida: despesasEmpresaSemSaida.length,
    saldoAposDespesasPendentes: arredondar(saldoSistemaBanco - totalSemSaida),
    duplicidades: {
      grupos: duplicidades.grupos.filter((g) => g.contas.some((c) => !c.mantida)).length,
      contasIds: [...new Set(duplicidades.grupos.flatMap((g) => g.contas.filter((c) => !c.mantida).map((c) => c.id)))],
    },
    impostosPagos: arredondar(contasPeriodo.filter((c) => c.retirar_reserva_impostos).reduce((soma, c) => soma + numero(c.valor), 0)),
    impostosPagosDetalhes,
    reservaImpostos: dadosSocios.reservaImpostosControle.saldoReserva,
    contasEmpresa: (bancosRes.data || []).filter((b) => b.ativo).map((b) => ({ id: b.id, nome: b.nome })),
    centrosCusto: (centrosRes.data || []).map((centro) => ({ id: centro.id, nome: centro.nome || "Sem categoria" })),
    repassesRecebidos: arredondar(recebidos),
    repassesDetalhes,
    margemConsultores: arredondar(margemConsultores),
    receitasEventos: arredondar(receitasEventos),
    receitasEventosDetalhes,
    resultadosMensais,
    movimentosEmpresa,
    comissoesConsultores: arredondar(comissoesConsultores),
    comissoesPorPessoa: Array.from(comissoesPorPessoa.values()).map((item) => ({ ...item, recebidaNoCaixa: arredondar(item.recebidaNoCaixa), reservada: arredondar(item.reservada) })).sort((a, b) => a.papel.localeCompare(b.papel) || a.nome.localeCompare(b.nome)),
    despesasPorMes,
    desempenhoConsultores,
    metasComerciais: { consultores: meta("consultores_cadastrados"), vendas: meta("quantidade_vendas"), credito: meta("valor_credito_vendido") },
    bancoEmpresa: banco ? { id: banco.id, nome: banco.nome, saldoSistema: saldoSistemaBanco } : null,
    socios,
    bloqueios,
    fechamentos: cortes,
    simples,
    despesasSimples,
    impostos: {
      retido: dadosSocios.reservaImpostosControle.retidoDeComissoes,
      pago: dadosSocios.reservaImpostosControle.impostosPagosComReserva,
      saldo: dadosSocios.reservaImpostosControle.saldoReserva,
      aPagarLancado: dadosSocios.reservaImpostosControle.impostosLancadosAPagar,
      guias: contasPagas.filter((conta) => conta.retirar_reserva_impostos)
        .map((conta) => ({ id: conta.id, descricao: conta.descricao, valor: arredondar(numero(conta.valor)), vencimento: conta.vencimento, pagoEm: conta.pago_em! }))
        .sort((a, b) => a.vencimento.localeCompare(b.vencimento)),
    },
  };
}

export async function salvarMetasComerciaisFechamento(form: FormData): Promise<void> {
  const { empresaAtiva } = await requireErpRouteAccess("conta-corrente-socios");
  const { empresaAtiva: permitida } = await requireTenantPermission("gerenciar_financeiro");
  if (permitida.id !== empresaAtiva.id) throw new Error("Empresa ativa divergente.");
  const hoje = obterHojeCuiaba();
  const inicio = `${hoje.slice(0, 7)}-01`;
  const fim = new Date(Date.UTC(Number(hoje.slice(0, 4)), Number(hoje.slice(5, 7)), 0)).toISOString().slice(0, 10);
  const metas = [
    ["consultores_cadastrados", "Consultores ativos no mês", dinheiro(form, "meta_consultores")],
    ["quantidade_vendas", "Vendas realizadas no mês", dinheiro(form, "meta_vendas")],
    ["valor_credito_vendido", "Crédito vendido no mês", dinheiro(form, "meta_credito")],
  ] as const;
  const admin = createAdminClient();
  for (const [indicador, titulo, valor_meta] of metas) {
    const { error: apagar } = await admin.from("metas_comerciais").delete().eq("empresa_id", empresaAtiva.id).eq("alvo_tipo", "empresa").eq("indicador", indicador).eq("data_inicio", inicio).eq("data_fim", fim);
    if (apagar) throw new Error(apagar.message);
    const { error } = await admin.from("metas_comerciais").insert({ empresa_id: empresaAtiva.id, titulo, alvo_tipo: "empresa", indicador, periodo_tipo: "mensal", data_inicio: inicio, data_fim: fim, valor_meta });
    if (error) throw new Error(error.message);
  }
  revalidatePath("/erp/fechamento-socios");
}

export async function carregarPainelFechamento(): Promise<PainelFechamento> {
  return lerPainel();
}

export async function registrarAporteProprioSocio(form: FormData): Promise<void> {
  const { empresaAtiva, usuario } = await requireErpRouteAccess("conta-corrente-socios");
  const { empresaAtiva: permitida } = await requireTenantPermission("gerenciar_financeiro");
  if (permitida.id !== empresaAtiva.id) throw new Error("Empresa ativa divergente.");
  const socioId = String(form.get("aporte_socio_id") || "");
  const contaId = String(form.get("aporte_conta_id") || "");
  const data = String(form.get("aporte_data") || "");
  const descricao = String(form.get("aporte_descricao") || "").trim();
  const comprovante = String(form.get("aporte_comprovante") || "").trim();
  const valorAporte = dinheiro(form, "aporte_valor");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || descricao.length < 3 || comprovante.length < 5) {
    throw new Error("Informe data, descrição e referência do depósito.");
  }
  const admin = createAdminClient();
  const { error } = await admin.rpc("rpc_registrar_aporte_proprio_socio_servidor", {
    p_empresa_id: empresaAtiva.id,
    p_socio_id: socioId,
    p_conta_bancaria_id: contaId,
    p_valor: valorAporte,
    p_data: data,
    p_descricao: descricao,
    p_comprovante: comprovante,
    p_idempotency_key: `aporte-proprio:${socioId}:${data}:${valorAporte}:${randomUUID()}`,
    p_auth_user_id: usuario.auth_user_id,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/erp/fechamento-socios");
  revalidatePath("/erp/conta-corrente-socios");
  revalidatePath("/erp/financeiro");
}

function dinheiro(form: FormData, chave: string) {
  const bruto = String(form.get(chave) || "").trim();
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(bruto)) throw new Error(`Valor inválido em ${chave}.`);
  return Number(bruto.replace(",", "."));
}

export async function registrarFechamentoSocios(form: FormData): Promise<{ id: string }> {
  const { empresaAtiva, usuario } = await requireErpRouteAccess("conta-corrente-socios");
  const { empresaAtiva: permitida } = await requireTenantPermission("gerenciar_financeiro");
  if (permitida.id !== empresaAtiva.id) throw new Error("Empresa ativa divergente.");
  const painel = await lerPainel();
  const fim = String(form.get("fim") || "");
  if (fim !== painel.hoje || fim < painel.inicio) throw new Error("Este painel fecha somente o histórico acumulado até hoje.");
  if (painel.bloqueios.length) throw new Error(`Ainda há pendências: ${painel.bloqueios.join(" ")}`);
  const referenciaExtrato = String(form.get("referencia_extrato") || "").trim();
  const fonteLucro = String(form.get("fonte_lucro") || "").trim();
  const observacoes = String(form.get("observacoes") || "").trim();
  if (referenciaExtrato.length < 10 || fonteLucro.length < 20 || observacoes.length < 20) {
    throw new Error("Informe a referência do extrato, a origem do lucro e as observações do acerto.");
  }
  const saldoExtrato = dinheiro(form, "saldo_extrato");
  if (!painel.bancoEmpresa || Math.abs(saldoExtrato - painel.bancoEmpresa.saldoSistema) > 0.01) {
    throw new Error("O saldo conferido no extrato deve bater com a conta da empresa no sistema.");
  }
  const retirada = painel.socios.map((socio) => ({ ...socio, retirada: dinheiro(form, `retirada_${socio.id}`) }));
  if (retirada.some((socio) => socio.retirada > 0)) {
    throw new Error("Efetive cada transferência no cartão do sócio antes de lacrar. O lacre não registra novas retiradas.");
  }
  const recursoAutomatico = arredondar(painel.margemConsultores + painel.receitasEventos);
  if (Math.abs(dinheiro(form, "lucro_consultores") - recursoAutomatico) > 0.01) {
    throw new Error("O valor que abate as despesas é calculado pelos repasses e pelas receitas de eventos; atualize a tela antes de fechar.");
  }
  const calculo = calcularFechamentoSocios({
    despesasPagas: painel.despesasPagas,
    lucroConsultores: recursoAutomatico,
    reservaImpostos: painel.reservaImpostos,
    caixaAntes: saldoExtrato,
    socios: retirada,
  });
  if (calculo.cobertura < 0) throw new Error("O caixa não cobre impostos, lucro restante e valores deixados pelos sócios.");
  const sociosComComprovantes = calculo.socios.map((socio) => {
    const comprovanteRetirada = String(form.get(`comprovante_${socio.id}`) || "").trim();
    if (socio.retirada > 0 && comprovanteRetirada.length < 8) {
      throw new Error(`Informe a referência do comprovante da retirada de ${socio.nome}.`);
    }
    return { ...socio, comprovanteRetirada };
  });
  if (form.get("confirmo") !== "sim") throw new Error("Confirme que conferiu o demonstrativo antes de lacrar.");
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("rpc_registrar_fechamento_socios_corte_servidor", {
    p_empresa_id: empresaAtiva.id,
    p_periodo_inicio: painel.inicio,
    p_periodo_fim: fim,
    p_demonstrativo: { ...calculo, socios: sociosComComprovantes, referenciaExtrato, fonteLucro, versao: 1, contaEmpresaId: painel.bancoEmpresa.id },
    p_observacoes: observacoes,
    p_idempotency_key: `corte-socios:${painel.inicio}:${fim}:${randomUUID()}`,
    p_auth_user_id: usuario.auth_user_id,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/erp/fechamento-socios");
  revalidatePath("/erp/conta-corrente-socios");
  return { id: data as string };
}
