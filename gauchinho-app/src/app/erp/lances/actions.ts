"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { classificarModalidadesLanceGrupo } from "@/lib/erp/modalidades-lance-grupo";
import { obterHojeCuiaba } from "@/lib/erp/conta-corrente-periodos";
import { createHash } from "node:crypto";
import { sugerirTetoLanceLivre } from "@/lib/erp/teto-lance-livre";
import { carregarResultados } from "@/lib/erp/assembleias-resumo";
import { indicadoresContemplacoes, normalizarCotaContemplacao, type ResultadoAssembleia } from "@/lib/erp/contemplacoes";
import { valorCreditoPorCota } from "@/lib/erp/valor-credito-cota";
import { registrarStatusOperacionalCota } from "@/lib/erp/status-operacional-cota";
import { ocultarCopiasLegadasSemLance } from "@/lib/erp/cotas-legadas-lances";
import { incluiLancePendente, motivosLancePendente } from "@/lib/automacoes/robos/lances-pendentes.mjs";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireErpRouteAccess } from "@/lib/erp/erp-acesso-server";

export type CotaLanceOperacionalDTO = {
  id: string;
  motivosPendenciaLance: string[];
  contaOperacionalLance: string | null;
  revisaoLance: string | null;
  numeroGrupo: string;
  numeroCota: string | null;
  valorCredito: number;
  saldoDevedor: number;
  prazo: number;
  parcela: number;
  statusCota: string;
  contemplada: boolean;
  dataContemplacao: string | null;
  tipoContemplacao: string | null;
  cliente: {
    id: string | null;
    nome: string;
    cpfCnpj: string | null;
    telefone: string | null;
    email: string | null;
  };
  administradora: {
    id: string | null;
    nome: string;
  };
  grupo: {
    id: string | null;
    codigoGrupo: string;
    lanceFixoPercentual: number | null;
    segundoLanceFixoPercentual: number | null;
    lanceEmbutidoPermitido: boolean;
    lanceEmbutidoPercentual: number | null;
    lanceFidelidadePermitido: boolean;
    mediaLanceLivre: number | null;
    ultimaAssembleia: { numero: number; data: string; cotasSorteadas: number } | null;
    lanceLivreMaximoPercentual: number | null;
    proximaAssembleiaData: string | null;
    tipoNome: string;
    modalidades: Array<{
      tipo: "LIVRE" | "FIXO" | "SEGUNDO_FIXO" | "FIDELIDADE";
      percentual: number | null;
      embutidoMaximo: number;
      nome: string;
    }>;
  };
  consultor: {
    id: string | null;
    nome: string;
  };
  estrategia: {
    id: string;
    dataLance: string | null;
    dataVencimento: string | null;
    lanceFixoAtivo: boolean;
    lanceFixoPercentual: number | null;
    lanceFixoValor: number | null;
    segundoLanceFixoAtivo: boolean;
    segundoLanceFixoPercentual: number | null;
    segundoLanceFixoValor: number | null;
    lanceFidelidadeAtivo: boolean;
    lanceFidelidadePercentual: number | null;
    lanceFidelidadeValor: number | null;
    lanceFidelidadeObservacao: string | null;
    lanceLivreAtivo: boolean;
    lanceLivreValor: number | null;
    lanceLivrePercentual: number | null;
    recursoProprioValor: number | null;
    lanceEmbutidoPercentual: number | null;
    lanceLivreEmbutidoPercentual: number | null;
    lanceFixoEmbutidoPercentual: number | null;
    segundoLanceFixoEmbutidoPercentual: number | null;
    lanceEmbutidoValor: number | null;
    parcelaReduzidaAtiva: boolean;
    observacoes: string | null;
    ativa: boolean;
    comprovanteUrl: string | null;
    comprovanteStoragePath: string | null;
    comprovanteNome: string | null;
    comprovantes: Array<{
      id: string;
      tipoLance: string;
      protocolo: string | null;
      comprovanteUrl: string | null;
      comprovanteStoragePath: string | null;
      ofertadoEm: string | null;
      status: string;
    }>;
    confirmado: boolean;
    confirmadoEm: string | null;
    confirmadoPorNome: string | null;
    confirmadoObservacao: string | null;
    revogadoEm: string | null;
    revogadoMotivo: string | null;
    protocoloLanceLivre: string | null;
    protocoloLanceFixo: string | null;
    protocoloSegundoLanceFixo: string | null;
    assembleiaNumero: string | null;
    assembleiaData: string | null;
    repetirSeisAssembleias: boolean;
    ultimoLanceOfertadoEm: string | null;
    ofertaOrigem: string | null;
  } | null;
  situacaoOperacional:
    | "SEM_ESTRATEGIA"
    | "CONFIRMADO"
    | "VENCENDO"
    | "VENCIDO"
    | "ATIVO"
    | "INATIVO";
  diasParaVencimento: number | null;
  ultimaAlteracaoEstrategia: { em: string; por: string | null } | null;
  historico: Array<{
    id: string;
    createdAt: string;
    motivo: string | null;
    estadoNovo: Record<string, unknown>;
  }>;
};

function saldoDevedorPorCota(cota: { snapshot_cota?: unknown }, saldoOpcao?: unknown): number {
  const snapshot = cota.snapshot_cota && typeof cota.snapshot_cota === "object"
    ? (cota.snapshot_cota as Record<string, unknown>)
    : null;
  // O saldo retornado pela Racon/Newcon e persistido no snapshot da cota é a
  // fonte de verdade para o lance. A opção do catálogo é apenas um fallback;
  // ela não representa o saldo individual atualizado do consorciado.
  return Number(snapshot?.saldo_devedor ?? saldoOpcao ?? 0);
}

export type LancesDashboardStats = {
  totalCotas: number;
  comLanceAtivo: number;
  semEstrategia: number;
  vencendoTrintaDias: number;
  vencidos: number;
  contempladas: number;
  lancesPendentes?: { total: number; primeiros: number; alterados: number };
};

export async function fetchCotasComLancesOperacional(filters?: {
  busca?: string;
  administradora?: string;
  tipo?: string;
  statusCota?: string;
  situacaoLance?: string;
  consultorId?: string;
}): Promise<{
  stats: LancesDashboardStats;
  rows: CotaLanceOperacionalDTO[];
  empresaId: string;
  podeSolicitarNovaOferta: boolean;
}> {
  const { empresaAtiva, usuario, allowedAccess } = await requireErpRouteAccess("lances");
  const podeSolicitarNovaOferta = allowedAccess.includes("robos");
  const emptyStats: LancesDashboardStats = {
    totalCotas: 0,
    comLanceAtivo: 0,
    semEstrategia: 0,
    vencendoTrintaDias: 0,
    vencidos: 0,
    contempladas: 0,
  };

  try {
    if (!empresaAtiva?.id) {
      return { stats: emptyStats, rows: [], empresaId: "", podeSolicitarNovaOferta };
    }

    const supabase = await createClient();

    // 1. Verificar escopo do usuário logado se for participante
    let escopoFiltroParticipanteId: string | null = null;
    if (usuario?.id) {
      try {
        const { data: part } = await supabase
          .from("participantes_comerciais")
          .select("id, escopo_visualizacao")
          .eq("empresa_id", empresaAtiva.id)
          .eq("usuario_id", usuario.id)
          .maybeSingle();

        if (
          part &&
          (part.escopo_visualizacao === "VINCULADOS" ||
            part.escopo_visualizacao === "CRIADOS" ||
            part.escopo_visualizacao === "VINCULADOS_OU_CRIADOS")
        ) {
          escopoFiltroParticipanteId = part.id;
        }
      } catch {
        // Se escopo_visualizacao ainda não existir na tabela, continua normalmente
      }
    }

    // 2. Buscar cotas_definitivas do tenant
    let cotasQuery = supabase
      .from("cotas_definitivas")
      .select("id, empresa_id, numero_grupo, numero_cota, valor_credito, snapshot_cota, prazo, parcela, status, contemplada, data_contemplacao, tipo_contemplacao, participante_comercial_id, venda_id, administradora_id, grupo_id, created_at, origem_registro, robo_boleto_login")
      .eq("empresa_id", empresaAtiva.id)
      .order("created_at", { ascending: false });

    if (escopoFiltroParticipanteId) {
      cotasQuery = cotasQuery.eq("participante_comercial_id", escopoFiltroParticipanteId);
    }

    const { data: cotasData, error: cotasError } = await cotasQuery;
    if (cotasError || !cotasData || cotasData.length === 0) {
      return { stats: emptyStats, rows: [], empresaId: empresaAtiva.id, podeSolicitarNovaOferta };
    }

    const cotaIds = cotasData.map((c) => c.id);
    const vendaIds = Array.from(new Set(cotasData.map((c) => c.venda_id).filter(Boolean)));
    const adminIds = Array.from(new Set(cotasData.map((c) => c.administradora_id).filter(Boolean)));
    const grupoIds = Array.from(new Set(cotasData.map((c) => c.grupo_id).filter(Boolean)));
    const opcaoCotaIds = Array.from(new Set(cotasData.map((c) => {
      const snapshot = c.snapshot_cota && typeof c.snapshot_cota === "object" ? (c.snapshot_cota as Record<string, unknown>) : null;
      return typeof snapshot?.opcao_cota_id === "string" ? snapshot.opcao_cota_id : null;
    }).filter(Boolean)));
    const participanteIds = Array.from(new Set(cotasData.map((c) => c.participante_comercial_id).filter(Boolean)));

    // 3. Consultas paralelas auxiliares
    const [
      vendasRes,
      adminsRes,
      gruposRes,
      cotasOpcoesRes,
      modalidadesRes,
      resultadosRes,
      tiposRes,
      partRes,
      estrategiasRes,
      historicoRes,
      ofertasRes,
    ] = await Promise.all([
      vendaIds.length > 0
        ? supabase.from("vendas").select("id, cliente_nome, cliente_cpf_cnpj, cliente_telefone, cliente_email, participante_comercial_id, cliente_id, status, cliente:clientes(nao_executar_lance_automatico), exclusao_administrativa:snapshot_venda->exclusao_administrativa_208").in("id", vendaIds)
        : Promise.resolve({ data: [] }),
      adminIds.length > 0
        ? supabase.from("administradoras").select("id, nome").in("id", adminIds)
        : Promise.resolve({ data: [] }),
      grupoIds.length > 0
        ? supabase.from("grupos_consorcio").select("id, codigo_grupo, permite_lance_embutido, percentual_lance_embutido, tipo_administradora_id, ultima_assembleia_numero, regras_contemplacao, prazo_total").in("id", grupoIds)
        : Promise.resolve({ data: [] }),
      opcaoCotaIds.length > 0
        ? supabase.from("grupos_cotas").select("id, saldo_devedor").in("id", opcaoCotaIds)
        : Promise.resolve({ data: [] }),
      grupoIds.length > 0
        ? supabase.from("grupos_modalidades_lance").select("id, grupo_id, nome, percentual_lance_embutido, ativo, ordem").in("grupo_id", grupoIds).eq("ativo", true).order("ordem", { ascending: true })
        : Promise.resolve({ data: [] }),
      carregarResultados(supabase, grupoIds).catch((): ResultadoAssembleia[] => []),
      supabase.from("administradora_tipos").select("id, nome"),
      participanteIds.length > 0
        ? supabase.from("participantes_comerciais").select("id, nome").in("id", participanteIds)
        : Promise.resolve({ data: [] }),
      cotaIds.length > 0
        ? supabase.from("cota_estrategias_lance").select("*").in("cota_definitiva_id", cotaIds)
        : Promise.resolve({ data: [] }),
      cotaIds.length > 0
        ? supabase.from("cota_estrategias_lance_historico").select("*").in("cota_definitiva_id", cotaIds).order("created_at", { ascending: false })
        : Promise.resolve({ data: [] }),
      cotaIds.length > 0
        ? supabase.from("cota_lances_ofertados").select("id, cota_definitiva_id, tipo_lance, protocolo, comprovante_storage_path, comprovante_url, ofertado_em, status").in("cota_definitiva_id", cotaIds).order("ofertado_em", { ascending: false })
        : Promise.resolve({ data: [] }),
    ]);

    // Mapas para lookup O(1)
    const vendasMap = new Map((vendasRes.data ?? []).map((v) => [v.id, v]));
    const adminsMap = new Map((adminsRes.data ?? []).map((a) => [a.id, a]));
    const gruposMap = new Map((gruposRes.data ?? []).map((g) => [g.id, g]));
    const opcoesCotasMap = new Map((cotasOpcoesRes.data ?? []).map((opcao) => [opcao.id, opcao]));
    const modalidadesByGrupo = new Map<string, any[]>();
    for (const modalidade of (modalidadesRes.data ?? []) as any[]) {
      const lista = modalidadesByGrupo.get(modalidade.grupo_id) ?? [];
      lista.push(modalidade);
      modalidadesByGrupo.set(modalidade.grupo_id, lista);
    }
    const resultadosByGrupo = new Map<string, ResultadoAssembleia[]>();
    for (const resultado of resultadosRes) {
      const lista = resultadosByGrupo.get(resultado.grupo_id) ?? [];
      lista.push(resultado);
      resultadosByGrupo.set(resultado.grupo_id, lista);
    }
    const indicadoresPorGrupo = new Map((gruposRes.data ?? []).map((grupo) => {
      const resultados = resultadosByGrupo.get(grupo.id) ?? [];
      const numero = Math.max(Number(grupo.ultima_assembleia_numero) || 0, resultados[0]?.assembleia_numero ?? 0);
      const ultima = resultados.find((resultado) => resultado.assembleia_numero === numero);
      return [grupo.id, {
        mediaLanceLivre: indicadoresContemplacoes(resultados, numero, null).media_lance_3m,
        tetoSugerido: sugerirTetoLanceLivre(ultima, Number(grupo.prazo_total)),
        ultimaAssembleia: ultima ? {
          numero,
          data: ultima.assembleia_data,
          cotasSorteadas: new Set(ultima.cotas
            .filter((cota) => cota.situacao_cota === "ATIVA" && cota.modalidade === "SORTEIO" && cota.cota.trim())
            .map((cota) => normalizarCotaContemplacao(cota.cota))).size,
        } : null,
      }] as const;
    }));
    const tiposMap = new Map((tiposRes.data ?? []).map((t) => [t.id, t]));
    const partMap = new Map((partRes.data ?? []).map((p) => [p.id, p]));
    const estMap = new Map((estrategiasRes.data ?? []).map((e) => [e.cota_definitiva_id, e]));
    const ofertasByCota = new Map<string, any[]>();
    for (const oferta of (ofertasRes.data ?? []) as any[]) {
      const lista = ofertasByCota.get(oferta.cota_definitiva_id) ?? [];
      lista.push(oferta);
      ofertasByCota.set(oferta.cota_definitiva_id, lista);
    }

    // Agrupar histórico por cota
    const histByCota = new Map<string, any[]>();
    for (const h of (historicoRes.data ?? []) as any[]) {
      if (!histByCota.has(h.cota_definitiva_id)) {
        histByCota.set(h.cota_definitiva_id, []);
      }
      histByCota.get(h.cota_definitiva_id)!.push(h);
    }

    const ultimasAlteracoes = new Map<string, { created_at: string; usuario_id: string | null }>();
    for (const [cotaId, historico] of histByCota) {
      const alteracao = historico.find((item) => typeof item.estado_novo?.lance_livre_ativo === "boolean");
      if (alteracao) ultimasAlteracoes.set(cotaId, alteracao);
    }
    const autoresIds = [...new Set([...ultimasAlteracoes.values()].flatMap((item) => item.usuario_id ? [item.usuario_id] : []))];
    const autores = new Map<string, string>();
    if (autoresIds.length) {
      const { data: vinculos } = await createAdminClient().from("empresa_usuarios")
        .select("usuario_id, usuario:usuarios!empresa_usuarios_usuario_id_fkey(nome)")
        .eq("empresa_id", empresaAtiva.id).in("usuario_id", autoresIds);
      for (const vinculo of vinculos ?? []) {
        const autor = Array.isArray(vinculo.usuario) ? vinculo.usuario[0] : vinculo.usuario;
        if (autor?.nome) autores.set(vinculo.usuario_id, autor.nome);
      }
    }

    const hoje = new Date();
    const hojeCuiaba = obterHojeCuiaba();
    hoje.setHours(0, 0, 0, 0);

    const cotasExibidas = ocultarCopiasLegadasSemLance(cotasData, cota => {
      const snapshot = cota.snapshot_cota as Record<string, unknown> | null;
      const venda = vendasMap.get(cota.venda_id);
      return {
        empresa: cota.empresa_id, administradora: cota.administradora_id, grupo: cota.grupo_id,
        cliente: venda?.cliente_id ?? null, numero: cota.numero_cota, codigoGrupo: cota.numero_grupo,
        origem: cota.origem_registro, contrato: snapshot?.contrato_newcon, versao: snapshot?.versao,
        arquivadaPorVinculo: cota.status === "cancelada" && venda?.status === "cancelada" &&
          cota.origem_registro === "IMPORTACAO_LEGADO" && snapshot?.origem === "REPASSE_PDF_CADASTRO_MINIMO" &&
          Boolean(venda.exclusao_administrativa),
        ativaNewcon: cota.status === "ativa" && venda?.status === "confirmada" &&
          snapshot?.fonte_dados_racon === "NEWCON" && snapshot?.situacao_cobranca_newcon === "NORMAL",
        copiaAtiva: cota.status === "ativa",
      };
    }, cota => cota.contemplada || estMap.has(cota.id) ||
      histByCota.has(cota.id) || (ofertasRes.data ?? []).some(oferta => oferta.cota_definitiva_id === cota.id));
    let allRows: CotaLanceOperacionalDTO[] = cotasExibidas.map((c) => {
      const venda = c.venda_id ? vendasMap.get(c.venda_id) : null;
      const admin = c.administradora_id ? adminsMap.get(c.administradora_id) : null;
      const grupo = c.grupo_id ? gruposMap.get(c.grupo_id) : null;
      const tipo = grupo?.tipo_administradora_id ? tiposMap.get(grupo.tipo_administradora_id) : null;
      const consultorId = c.participante_comercial_id || venda?.participante_comercial_id;
      const consultor = consultorId ? partMap.get(consultorId) : null;
      const est = estMap.get(c.id);
      const snapshot = c.snapshot_cota && typeof c.snapshot_cota === "object" ? (c.snapshot_cota as Record<string, unknown>) : null;
      const opcaoCota = typeof snapshot?.opcao_cota_id === "string" ? opcoesCotasMap.get(snapshot.opcao_cota_id) : null;
      // A estratégia pode estar habilitada para o robô antes de qualquer oferta.
      // Datas e validade só representam um lance efetivamente enviado quando
      // existe protocolo, horário de oferta ou confirmação auditável.
      const lanceEfetivado = Boolean(
        est?.ultimo_lance_ofertado_em ||
          est?.protocolo_lance_livre ||
          est?.protocolo_lance_fixo ||
          est?.protocolo_segundo_lance_fixo ||
          est?.confirmado,
      );
      const modalidades = classificarModalidadesLanceGrupo(
        modalidadesByGrupo.get(c.grupo_id) ?? [], grupo?.regras_contemplacao, grupo?.percentual_lance_embutido,
      );
      const primeiroFixo = modalidades.find((m) => m.tipo === "FIXO");
      const segundoFixo = modalidades.find((m) => m.tipo === "SEGUNDO_FIXO");
      const hist = histByCota.get(c.id) ?? [];
      const ultimaAlteracao = ultimasAlteracoes.get(c.id);

      let situacao: CotaLanceOperacionalDTO["situacaoOperacional"] = "SEM_ESTRATEGIA";
      let diasParaVencimento: number | null = null;

      if (est && est.ativa !== false) {
        if (lanceEfetivado && est.data_vencimento) {
          try {
            const [y, m, d] = String(est.data_vencimento).split("-").map(Number);
            const dataVenc = new Date(y, m - 1, d);
            const diffTime = dataVenc.getTime() - hoje.getTime();
            diasParaVencimento = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          } catch {
            diasParaVencimento = null;
          }
        }

        if (est.confirmado) {
          situacao = "CONFIRMADO";
        } else if (diasParaVencimento !== null) {
          if (diasParaVencimento < 0) {
            situacao = "VENCIDO";
          } else if (diasParaVencimento <= 30) {
            situacao = "VENCENDO";
          } else {
            situacao = "ATIVO";
          }
        } else {
          situacao = "ATIVO";
        }
      } else if (est && est.ativa === false) {
        situacao = "INATIVO";
      }

      return {
        id: c.id,
        contaOperacionalLance: c.robo_boleto_login,
        revisaoLance: est?.updated_at ?? null,
        motivosPendenciaLance: c.numero_cota && c.robo_boleto_login && c.status === "ativa" && !c.contemplada &&
          venda && venda.status !== "cancelada" && venda.cliente &&
          !(Array.isArray(venda.cliente) ? venda.cliente[0] : venda.cliente)?.nao_executar_lance_automatico
          ? motivosLancePendente(est, hist, hojeCuiaba) : [],
        numeroGrupo: c.numero_grupo || "—",
        numeroCota: c.numero_cota || null,
        valorCredito: valorCreditoPorCota(c),
        saldoDevedor: saldoDevedorPorCota(c, opcaoCota?.saldo_devedor),
        prazo: Number(c.prazo || 0),
        parcela: Number(c.parcela || 0),
        statusCota: c.status || "ativa",
        contemplada: Boolean(c.contemplada || c.status === "contemplada"),
        dataContemplacao: c.data_contemplacao ?? null,
        tipoContemplacao: c.tipo_contemplacao ?? null,
        cliente: {
          id: venda?.cliente_id || null,
          nome: venda?.cliente_nome || "Cliente",
          cpfCnpj: venda?.cliente_cpf_cnpj || null,
          telefone: venda?.cliente_telefone || null,
          email: venda?.cliente_email || null,
        },
        administradora: {
          id: admin?.id || null,
          nome: admin?.nome || "—",
        },
        grupo: {
          id: grupo?.id || null,
          codigoGrupo: grupo?.codigo_grupo || c.numero_grupo || "—",
          lanceFixoPercentual: primeiroFixo?.percentual ?? null,
          segundoLanceFixoPercentual: segundoFixo?.percentual ?? null,
          lanceEmbutidoPermitido: Boolean(grupo?.permite_lance_embutido),
          lanceEmbutidoPercentual: grupo?.percentual_lance_embutido ? Math.round(Number(grupo.percentual_lance_embutido)) : null,
          lanceFidelidadePermitido: modalidades.some((m) => m.tipo === "FIDELIDADE"),
          mediaLanceLivre: indicadoresPorGrupo.get(c.grupo_id)?.mediaLanceLivre ?? null,
          ultimaAssembleia: indicadoresPorGrupo.get(c.grupo_id)?.ultimaAssembleia ?? null,
          lanceLivreMaximoPercentual: indicadoresPorGrupo.get(c.grupo_id)?.tetoSugerido ?? null,
          proximaAssembleiaData: null,
          tipoNome: tipo?.nome || "Consórcio",
          modalidades,
        },
        consultor: {
          id: consultor?.id || null,
          nome: consultor?.nome || "—",
        },
        estrategia: est
          ? {
              id: est.id,
              dataLance: est.data_lance || null,
              dataVencimento: lanceEfetivado ? est.data_vencimento || null : null,
              lanceFixoAtivo: Boolean(est.lance_fixo_ativo),
              lanceFixoPercentual: est.lance_fixo_percentual ? Number(est.lance_fixo_percentual) : null,
              lanceFixoValor: est.lance_fixo_valor ? Number(est.lance_fixo_valor) : null,
              segundoLanceFixoAtivo: Boolean(est.segundo_lance_fixo_ativo),
              segundoLanceFixoPercentual: est.segundo_lance_fixo_percentual ? Number(est.segundo_lance_fixo_percentual) : null,
              segundoLanceFixoValor: est.segundo_lance_fixo_valor ? Number(est.segundo_lance_fixo_valor) : null,
              lanceFidelidadeAtivo: Boolean(est.lance_fidelidade_ativo),
              lanceFidelidadePercentual: est.lance_fidelidade_percentual ? Number(est.lance_fidelidade_percentual) : null,
              lanceFidelidadeValor: est.lance_fidelidade_valor ? Number(est.lance_fidelidade_valor) : null,
              lanceFidelidadeObservacao: est.lance_fidelidade_observacao || null,
              lanceLivreAtivo: Boolean(est.lance_livre_ativo),
              lanceLivreValor: est.lance_livre_valor ? Number(est.lance_livre_valor) : null,
              lanceLivrePercentual: est.lance_livre_percentual ? Number(est.lance_livre_percentual) : null,
              recursoProprioValor: est.recurso_proprio_valor ? Number(est.recurso_proprio_valor) : null,
              lanceEmbutidoPercentual: est.lance_embutido_percentual ? Math.round(Number(est.lance_embutido_percentual)) : null,
              lanceLivreEmbutidoPercentual: est.lance_livre_embutido_percentual == null ? null : Number(est.lance_livre_embutido_percentual),
              lanceFixoEmbutidoPercentual: est.lance_fixo_embutido_percentual == null ? null : Number(est.lance_fixo_embutido_percentual),
              segundoLanceFixoEmbutidoPercentual: est.segundo_lance_fixo_embutido_percentual == null ? null : Number(est.segundo_lance_fixo_embutido_percentual),
              lanceEmbutidoValor: est.lance_embutido_valor ? Number(est.lance_embutido_valor) : null,
              parcelaReduzidaAtiva: Boolean(est.parcela_reduzida_ativa),
              observacoes: est.observacoes || null,
              ativa: est.ativa !== false,
              comprovanteUrl: est.comprovante_url || null,
              comprovanteStoragePath: est.comprovante_storage_path || null,
              comprovanteNome: est.comprovante_nome || null,
              comprovantes: (ofertasByCota.get(c.id) ?? []).map((oferta) => ({
                id: oferta.id,
                tipoLance: oferta.tipo_lance,
                protocolo: oferta.protocolo || null,
                comprovanteUrl: oferta.comprovante_url || null,
                comprovanteStoragePath: oferta.comprovante_storage_path || null,
                ofertadoEm: oferta.ofertado_em || null,
                status: oferta.status || "CONFIRMADO",
              })),
              confirmado: Boolean(est.confirmado),
              confirmadoEm: est.confirmado_em || null,
              confirmadoPorNome: est.confirmado_por_nome || null,
              confirmadoObservacao: est.confirmado_observacao || null,
              revogadoEm: est.revogado_em || null,
              revogadoMotivo: est.revogado_motivo || null,
              protocoloLanceLivre: est.protocolo_lance_livre || null,
              protocoloLanceFixo: est.protocolo_lance_fixo || null,
              protocoloSegundoLanceFixo: est.protocolo_segundo_lance_fixo || null,
              assembleiaNumero: est.assembleia_numero || null,
              assembleiaData: est.assembleia_data || null,
              repetirSeisAssembleias: Boolean(est.repetir_seis_assembleias),
              ultimoLanceOfertadoEm: est.ultimo_lance_ofertado_em || null,
              ofertaOrigem: est.oferta_origem || null,
            }
          : null,
        situacaoOperacional: situacao,
        diasParaVencimento,
        ultimaAlteracaoEstrategia: ultimaAlteracao ? {
          em: ultimaAlteracao.created_at,
          por: ultimaAlteracao.usuario_id ? autores.get(ultimaAlteracao.usuario_id) ?? null : null,
        } : null,
        historico: hist.map((h) => ({
          id: h.id,
          createdAt: h.created_at,
          motivo: h.motivo,
          estadoNovo: h.estado_novo || {},
        })),
      };
    });

    const statusNaoOperacional = (row: CotaLanceOperacionalDTO) =>
      row.contemplada || ["contemplada", "cancelada"].includes(row.statusCota.toLowerCase());

    const stats: LancesDashboardStats = {
      totalCotas: allRows.length,
      comLanceAtivo: allRows.filter((r) => !statusNaoOperacional(r) && r.estrategia?.ativa && r.situacaoOperacional !== "SEM_ESTRATEGIA").length,
      semEstrategia: allRows.filter((r) => !statusNaoOperacional(r) && r.situacaoOperacional === "SEM_ESTRATEGIA").length,
      vencendoTrintaDias: allRows.filter((r) => !statusNaoOperacional(r) && r.situacaoOperacional === "VENCENDO").length,
      vencidos: allRows.filter((r) => !statusNaoOperacional(r) && r.situacaoOperacional === "VENCIDO").length,
      contempladas: allRows.filter((r) => r.contemplada).length,
      lancesPendentes: {
        total: allRows.filter(c => incluiLancePendente(c.motivosPendenciaLance, "PENDENTES")).length,
        primeiros: allRows.filter(c => c.motivosPendenciaLance.includes("PRIMEIRO")).length,
        alterados: allRows.filter(c => c.motivosPendenciaLance.includes("ALTERADO")).length,
      },
    };

    if (filters?.busca?.trim()) {
      const term = filters.busca.trim().toLowerCase();
      allRows = allRows.filter((r) =>
        [
          r.cliente.nome,
          r.cliente.cpfCnpj,
          r.numeroGrupo,
          r.numeroCota,
          r.administradora.nome,
          r.consultor.nome,
        ].some((x) => x?.toLowerCase().includes(term))
      );
    }

    if (filters?.administradora) {
      allRows = allRows.filter((r) => r.administradora.nome === filters.administradora);
    }

    if (filters?.tipo) {
      allRows = allRows.filter((r) => r.grupo.tipoNome === filters.tipo);
    }

    if (filters?.statusCota) {
      allRows = allRows.filter((r) => r.statusCota === filters.statusCota);
    }

    if (filters?.situacaoLance) {
      allRows = allRows.filter((r) => r.situacaoOperacional === filters.situacaoLance);
    }

    if (filters?.consultorId) {
      allRows = allRows.filter((r) => r.consultor.id === filters.consultorId);
    }

    return { stats, rows: allRows, empresaId: empresaAtiva.id, podeSolicitarNovaOferta };
  } catch {
    return { stats: emptyStats, rows: [], empresaId: "", podeSolicitarNovaOferta };
  }
}


class ErroValidacaoLance extends Error {}

function erroDaAcao(error: unknown, fallback: string) {
  unstable_rethrow(error);
  if (error instanceof ErroValidacaoLance) return error.message;
  console.error(fallback, error);
  return fallback;
}

export async function salvarEstrategiaLanceCompletaAction(formData: FormData) {
  try {
    const dados = await salvarEstrategiaLanceCompleta(formData);
    return { ok: true as const, ...dados };
  } catch (error) {
    return { ok: false as const, mensagem: erroDaAcao(error, "Não foi possível salvar a estratégia.") };
  }
}

async function salvarEstrategiaLanceCompleta(formData: FormData) {
  const { empresaAtiva, usuario } = await requireErpRouteAccess("lances");
  if (!empresaAtiva?.id) throw new ErroValidacaoLance("Empresa ativa não encontrada.");

  const cotaId = String(formData.get("cota_id") ?? "");
  if (!cotaId) throw new ErroValidacaoLance("ID da cota obrigatório.");

  const num = (k: string) => {
    const v = formData.get(k);
    if (!v) return null;
    let clean = String(v).replace(/[R$\s]/g, "").trim();
    if (!clean) return null;
    if (clean.includes(".") && clean.includes(",")) {
      clean = clean.replace(/\./g, "").replace(",", ".");
    } else if (clean.includes(",")) {
      clean = clean.replace(",", ".");
    }
    const n = Number(clean);
    return isNaN(n) ? null : n;
  };

  const normalizeDate = (dStr: string) => {
    if (!dStr) return null;
    const s = dStr.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) {
      const [d, m, y] = s.split("/");
      return `${y}-${m}-${d}`;
    }
    return s;
  };

  // A data editável da estratégia não substitui o protocolo nem a data da oferta do robô.
  const dataLance = normalizeDate(String(formData.get("data_lance") ?? "").trim()) ?? obterHojeCuiaba();
  if (!dataCalendarioValida(dataLance)) throw new ErroValidacaoLance("Informe uma data de lance válida.");
  const dataVencimento = normalizeDate(String(formData.get("data_vencimento") ?? "").trim());

  const lanceFixoAtivo = formData.get("lance_fixo_ativo") === "on";
  const segundoLanceFixoAtivo = formData.get("segundo_lance_fixo_ativo") === "on";
  const lanceFidelidadeAtivo = formData.get("lance_fidelidade_ativo") === "on";
  const lanceLivreAtivo = formData.get("lance_livre_ativo") === "on";
  const lanceLivreUsarMaximo = formData.get("lance_livre_usar_maximo") === "on";
  const parcelaReduzidaAtiva = formData.get("parcela_reduzida_ativa") === "on";

  const lanceFixoPercentual = num("lance_fixo_percentual");
  const lanceFixoValor = num("lance_fixo_valor");
  const segundoLanceFixoPercentual = num("segundo_lance_fixo_percentual");
  const segundoLanceFixoValor = num("segundo_lance_fixo_valor");
  const lanceFidelidadePercentual = num("lance_fidelidade_percentual");
  const lanceFidelidadeValor = num("lance_fidelidade_valor");
  const lanceFidelidadeObservacao = String(formData.get("lance_fidelidade_observacao") ?? "").trim() || null;
  const lanceLivrePercentual = num("lance_livre_percentual");
  const lanceLivreValor = num("lance_livre_valor");
  const lanceLivreEmbutidoPercentual = num("lance_livre_embutido_percentual");
  const lanceFixoEmbutidoPercentual = num("lance_fixo_embutido_percentual");
  const segundoLanceFixoEmbutidoPercentual = num("segundo_lance_fixo_embutido_percentual");
  const recursoProprioValor = num("recurso_proprio_valor");
  const lanceEmbutidoPercentual = num("lance_embutido_percentual");
  const observacoes = String(formData.get("observacoes") ?? "").trim() || null;
  const motivo = String(formData.get("motivo") ?? "").trim() || "Atualização de estratégia operacional de lance";
  const consultorResponsavelId = String(formData.get("consultor_responsavel_id") ?? "").trim() || null;

  // Processar Upload de Comprovante se enviado
  const comprovanteFile = formData.get("comprovante_file") as File | null;
  let comprovanteUrl: string | null = null;
  let comprovanteStoragePath: string | null = null;
  let comprovanteNome: string | null = null;

  const adminSupabase = createAdminClient();

  if (comprovanteFile && comprovanteFile.size > 0) {
    const ext = comprovanteFile.name.split(".").pop()?.toLowerCase() || "pdf";
    const path = `${empresaAtiva.id}/${cotaId}/comprovante_${Date.now()}.${ext}`;

    const { error: uploadErr } = await adminSupabase.storage
      .from("lances-comprovantes")
      .upload(path, comprovanteFile, { contentType: comprovanteFile.type || "application/octet-stream", upsert: true });

    if (!uploadErr) {
      comprovanteStoragePath = path;
      comprovanteNome = comprovanteFile.name;
      const { data: signData } = await adminSupabase.storage
        .from("lances-comprovantes")
        .createSignedUrl(path, 60 * 60 * 24 * 7); // 7 dias
      comprovanteUrl = signData?.signedUrl || null;
    }
  }

  // Buscar cota para validação de crédito e regras de grupo
  const { data: cota, error: cotaErr } = await adminSupabase
    .from("cotas_definitivas")
    .select("valor_credito, snapshot_cota, grupo_id, grupo:grupos_consorcio(percentual_lance_embutido,regras_contemplacao,prazo_total,ultima_assembleia_numero, modalidades:grupos_modalidades_lance(nome,ativo,percentual_lance_embutido,ordem))")
    .eq("id", cotaId)
    .eq("empresa_id", empresaAtiva.id)
    .single();
  if (cotaErr || !cota) throw new ErroValidacaoLance("Cota não encontrada nesta empresa.");

  const grupo = Array.isArray(cota.grupo) ? cota.grupo[0] : cota.grupo;
  const modalidadesDoGrupo = (Array.isArray(grupo?.modalidades) ? grupo.modalidades : grupo?.modalidades ? [grupo.modalidades] : [])
    .filter((modalidade: any) => modalidade?.ativo !== false);
  const modalidades = classificarModalidadesLanceGrupo(
    modalidadesDoGrupo, grupo?.regras_contemplacao, grupo?.percentual_lance_embutido,
  );
  const conferirFixo = (tipo: "FIXO" | "SEGUNDO_FIXO", ativo: boolean, percentual: number | null, embutido: number | null) => {
    if (!ativo) return percentual;
    const cadastro = modalidades.find((item) => item.tipo === tipo);
    const nome = tipo === "FIXO" ? "lance fixo" : "segundo lance fixo";
    if (modalidades.length && !cadastro) throw new ErroValidacaoLance("Este grupo não possui " + nome + " habilitado.");
    if (cadastro?.percentual != null && percentual != null && Math.abs(cadastro.percentual - percentual) > 0.0001) {
      throw new ErroValidacaoLance("O percentual do " + nome + " deste grupo é " + cadastro.percentual + "%.");
    }
    if (cadastro && embutido != null && (embutido < 0 || embutido > cadastro.embutidoMaximo + 0.0001)) {
      throw new ErroValidacaoLance("O limite de embutido do " + nome + " é " + cadastro.embutidoMaximo + "%.");
    }
    return cadastro?.percentual ?? percentual;
  };
  const fixoEfetivo = conferirFixo("FIXO", lanceFixoAtivo, lanceFixoPercentual, lanceFixoEmbutidoPercentual);
  const segundoFixoEfetivo = conferirFixo("SEGUNDO_FIXO", segundoLanceFixoAtivo, segundoLanceFixoPercentual, segundoLanceFixoEmbutidoPercentual);
  if (lanceFidelidadeAtivo && modalidades.length && !modalidades.some((item) => item.tipo === "FIDELIDADE")) {
    throw new ErroValidacaoLance("Este grupo não possui lance fidelidade habilitado.");
  }

  let maxLanceLivre: number | null = null;
  if (lanceLivreAtivo && lanceLivreUsarMaximo) {
    const resultados = cota.grupo_id ? await carregarResultados(adminSupabase, [cota.grupo_id]) : [];
    const numero = Math.max(Number(grupo?.ultima_assembleia_numero) || 0, resultados[0]?.assembleia_numero ?? 0);
    maxLanceLivre = sugerirTetoLanceLivre(resultados.find((resultado) => resultado.assembleia_numero === numero), Number(grupo?.prazo_total));
    if (maxLanceLivre == null) throw new ErroValidacaoLance("A sugestão de teto mudou. Reabra a cota ou desmarque a opção para informar o lance.");
  }

  const maxEmbutidoLivre = Math.round(Math.max(
    Number(grupo?.percentual_lance_embutido || 0),
    ...modalidadesDoGrupo
      .filter((modalidade: any) => String(modalidade?.nome ?? "").toUpperCase().includes("LIVRE"))
      .map((modalidade: any) => Number(modalidade?.percentual_lance_embutido || 0)),
  ));
  // Só usa automaticamente o teto quando o operador marca essa opção.
  const lanceLivrePercentualEfetivo = lanceLivreAtivo && lanceLivreUsarMaximo && maxLanceLivre ? maxLanceLivre : lanceLivrePercentual;
  const lanceLivreEmbutidoPercentualEfetivo = lanceLivreAtivo && lanceLivreUsarMaximo && maxLanceLivre && maxEmbutidoLivre > 0
    ? Math.min(maxEmbutidoLivre, maxLanceLivre)
    : lanceLivreEmbutidoPercentual;

  const snapshotCota = cota.snapshot_cota && typeof cota.snapshot_cota === "object" ? (cota.snapshot_cota as Record<string, unknown>) : null;
  const opcaoCotaId = typeof snapshotCota?.opcao_cota_id === "string" ? snapshotCota.opcao_cota_id : null;
  const { data: opcaoCota } = opcaoCotaId
    ? await adminSupabase.from("grupos_cotas").select("saldo_devedor").eq("id", opcaoCotaId).maybeSingle()
    : { data: null };
  const saldoDevedor = saldoDevedorPorCota(cota, opcaoCota?.saldo_devedor);
  const lanceLivrePercentualCalculado = lanceLivrePercentualEfetivo ?? (
    lanceLivreValor && saldoDevedor > 0 ? Number(((lanceLivreValor / saldoDevedor) * 100).toFixed(4)) : null
  );
  if (lanceLivreAtivo && lanceLivrePercentualCalculado != null &&
    (lanceLivrePercentualCalculado <= 0 || lanceLivrePercentualCalculado > 100)) {
    throw new ErroValidacaoLance("Informe um percentual de lance livre maior que zero e de até 100%.");
  }
  const lanceLivreValorEfetivo = lanceLivrePercentualCalculado && saldoDevedor > 0
    ? Number(((saldoDevedor * lanceLivrePercentualCalculado) / 100).toFixed(2))
    : lanceLivreValor;
  const recursoProprioValorEfetivo = lanceLivreAtivo && lanceLivreUsarMaximo && maxLanceLivre && saldoDevedor > 0
    ? Number((saldoDevedor * Math.max(lanceLivrePercentualCalculado! - lanceLivreEmbutidoPercentualEfetivo!, 0) / 100).toFixed(2))
    : recursoProprioValor;
  const lanceEmbutidoValorCalculado =
    lanceEmbutidoPercentual && saldoDevedor > 0 ? Number(((saldoDevedor * lanceEmbutidoPercentual) / 100).toFixed(2)) : null;

  const dadosUpsert: Record<string, unknown> = {
    empresa_id: empresaAtiva.id,
    cota_definitiva_id: cotaId,
    data_lance: dataLance,
    data_vencimento: dataVencimento,
    lance_fixo_ativo: lanceFixoAtivo,
    lance_fixo_percentual: fixoEfetivo,
    lance_fixo_valor: lanceFixoValor,
    segundo_lance_fixo_ativo: segundoLanceFixoAtivo,
    segundo_lance_fixo_percentual: segundoFixoEfetivo,
    segundo_lance_fixo_valor: segundoLanceFixoValor,
    lance_fidelidade_ativo: lanceFidelidadeAtivo,
    lance_fidelidade_percentual: lanceFidelidadePercentual,
    lance_fidelidade_valor: lanceFidelidadeValor,
    lance_fidelidade_observacao: lanceFidelidadeObservacao,
    lance_livre_ativo: lanceLivreAtivo,
    lance_livre_percentual: lanceLivrePercentualCalculado,
    lance_livre_valor: lanceLivreValorEfetivo,
    recurso_proprio_valor: recursoProprioValorEfetivo,
    lance_embutido_percentual: lanceEmbutidoPercentual,
    lance_embutido_valor: lanceEmbutidoValorCalculado,
    lance_livre_embutido_percentual: lanceLivreEmbutidoPercentualEfetivo,
    lance_fixo_embutido_percentual: lanceFixoEmbutidoPercentual,
    segundo_lance_fixo_embutido_percentual: segundoLanceFixoEmbutidoPercentual,
    parcela_reduzida_ativa: parcelaReduzidaAtiva,
    observacoes,
    ativa: true,
    consultor_responsavel_id: consultorResponsavelId,
    updated_by_usuario_id: usuario.id,
    updated_at: new Date().toISOString(),
  };

  if (comprovanteStoragePath) {
    dadosUpsert.comprovante_storage_path = comprovanteStoragePath;
    dadosUpsert.comprovante_url = comprovanteUrl;
    dadosUpsert.comprovante_nome = comprovanteNome;
  }

  // Buscar estado anterior para histórico
  const { data: estadoAnterior } = await adminSupabase
    .from("cota_estrategias_lance")
    .select("*")
    .eq("cota_definitiva_id", cotaId)
    .maybeSingle();

  const { data: saved, error: saveErr } = await adminSupabase
    .from("cota_estrategias_lance")
    .upsert(dadosUpsert, { onConflict: "cota_definitiva_id" })
    .select("id")
    .single();

  if (saveErr) throw new Error(saveErr.message);

  // Inserir histórico
  const { error: erroHistorico } = await adminSupabase.from("cota_estrategias_lance_historico").insert({
    empresa_id: empresaAtiva.id,
    estrategia_id: saved.id,
    cota_definitiva_id: cotaId,
    estado_anterior: estadoAnterior ? (estadoAnterior as any) : null,
    estado_novo: dadosUpsert,
    motivo,
    usuario_id: usuario?.id || null,
  });

  revalidatePath("/erp/lances");
  revalidatePath("/erp");
  if (erroHistorico) console.error("Falha ao registrar o histórico da estratégia", erroHistorico);
  return { cotaId, estrategiaAtualizadaEm: String(dadosUpsert.updated_at), historicoRegistrado: !erroHistorico };
}

export async function enfileirarLancesPendentesAction(
  modo: "PENDENTES" | "PRIMEIROS" | "ALTERADOS",
  roboId?: string,
) {
  try {
    const { empresaAtiva, usuario, allowedAccess } = await requireErpRouteAccess("lances");
    if (!allowedAccess.includes("robos")) throw new ErroValidacaoLance("Sua conta não tem acesso à execução de robôs.");
    if (!["PENDENTES", "PRIMEIROS", "ALTERADOS"].includes(modo)) throw new ErroValidacaoLance("Tipo de busca inválido.");
    const admin = createAdminClient();
    const [carteira, configs] = await Promise.all([
      fetchCotasComLancesOperacional(),
      admin.from("robo_configuracoes").select("id,portal_tipo,administradora_id,configuracao_tarefas")
        .eq("empresa_id", empresaAtiva.id).eq("ativo", true).eq("modo", "PRODUCAO").eq("portal_tipo", "RACON")
        .eq("configuracao_tarefas->>tipo_rotina", "FRANQUIA_LANCES_AUTOMATICOS"),
    ]);
    if (carteira.empresaId !== empresaAtiva.id || configs.error) throw new ErroValidacaoLance("Não foi possível consultar a carteira de lances.");
    const robos = (configs.data ?? []).filter(r => ["RACON_FERNANDO", "GAUCHINHO_ERONI"].includes(r.configuracao_tarefas?.robo_boleto_login)
      && !Array.isArray(r.configuracao_tarefas?.cotas_alvo_ids));
    if (roboId && !robos.some(r => r.id === roboId)) throw new ErroValidacaoLance("Robô de lances indisponível nesta empresa.");
    const lotes = new Map<string, string[]>();
    const revisoes = new Map<string, string>();
    let semRobo = 0;
    for (const cota of carteira.rows) {
      if (!cota.revisaoLance || !incluiLancePendente(cota.motivosPendenciaLance, modo)) continue;
      const correspondentes = robos.filter(r => r.administradora_id === cota.administradora.id &&
        r.configuracao_tarefas?.robo_boleto_login === cota.contaOperacionalLance);
      if (roboId && !correspondentes.some(r => r.id === roboId)) continue;
      if (correspondentes.length !== 1) { semRobo++; continue; }
      const chave = correspondentes[0].id;
      const lote = lotes.get(chave) ?? [];
      lote.push(cota.id);
      lotes.set(chave, lote);
      revisoes.set(cota.id, cota.revisaoLance);
    }

    let encaminhadas = 0;
    const execucoes: string[] = [];
    const falhas: string[] = [];
    for (const robo of robos) {
      const alvos = lotes.get(robo.id)?.sort();
      if (!alvos?.length) continue;
      const conta = robo.configuracao_tarefas.robo_boleto_login === "RACON_FERNANDO" ? "Fernando" : "Eroni";
      const { data: recentes, error } = await admin.from("robo_execucoes").select("id,status,detalhes")
        .eq("robo_config_id", robo.id).order("iniciado_em", { ascending: false }).limit(50);
      if (error) { falhas.push(`Não foi possível conferir a fila de ${conta}.`); continue; }
      if (recentes?.some(e => ["PENDENTE", "PROCESSANDO"].includes(e.status))) {
        falhas.push(`Já há uma execução na fila para ${conta}. Aguarde e confira novamente.`);
        continue;
      }
      const revisoesAlvo = Object.fromEntries(alvos.map(id => [id, revisoes.get(id)]));
      const assinatura = createHash("sha256").update(JSON.stringify([modo, revisoesAlvo])).digest("hex");
      const chave = `lances-pendentes:${robo.id}:${assinatura}:${recentes?.[0]?.id ?? "primeira"}`;
      const { data, error: erroFila } = await admin.from("robo_execucoes").insert({
        empresa_id: empresaAtiva.id, robo_config_id: robo.id, portal_tipo: robo.portal_tipo,
        status: "PENDENTE", origem: "UI_MANUAL", dry_run: false, iniciado_por: usuario.id,
        detalhes: { agendamento_chave: chave, tipo_solicitacao: "LANCES_PENDENTES",
          cotas_alvo_ids: alvos, parametros: {
            modo_execucao_lances: modo, retomar_modalidades_pendentes: true, revisoes_lances_pendentes: revisoesAlvo,
          },
          logs: [{ ts: new Date().toISOString(), msg: `Lote de ${alvos.length} cota(s) para ${conta}, modo ${modo}.` }],
        },
      }).select("id").single();
      if (erroFila || !data) { falhas.push(`Não foi possível registrar o lote de ${conta}.`); continue; }
      encaminhadas += alvos.length;
      execucoes.push(data.id);
    }
    revalidatePath("/erp/robos");
    return { ok: true as const, encaminhadas, execucoes, falhas, semRobo };
  } catch (error) {
    return { ok: false as const, mensagem: erroDaAcao(error, "Não foi possível enfileirar os lances.") };
  }
}

export async function solicitarNovaOfertaLanceAction(cotaId: string, estrategiaAtualizadaEm: string) {
  try {
    const dados = await solicitarNovaOfertaLance(cotaId, estrategiaAtualizadaEm);
    return { ok: true as const, ...dados };
  } catch (error) {
    return { ok: false as const, mensagem: erroDaAcao(error, "Não foi possível colocar a oferta na fila.") };
  }
}

async function solicitarNovaOfertaLance(cotaId: string, estrategiaAtualizadaEm: string) {
  const { empresaAtiva, usuario, allowedAccess } = await requireErpRouteAccess("lances");
  if (!allowedAccess.includes("robos")) throw new ErroValidacaoLance("Sua conta não tem acesso à execução de robôs.");
  if (!/^[a-f0-9-]{36}$/i.test(cotaId) || !Number.isFinite(Date.parse(estrategiaAtualizadaEm))) {
    throw new ErroValidacaoLance("Selecione uma cota com estratégia salva.");
  }

  const supabase = await createClient();
  const { data: cota, error: cotaError } = await supabase.from("cotas_definitivas")
    .select("id, numero_cota, status, contemplada, robo_boleto_login, administradora_id, participante_comercial_id, venda:vendas(status,cliente:clientes(nao_executar_lance_automatico))")
    .eq("id", cotaId).eq("empresa_id", empresaAtiva.id).maybeSingle();
  if (cotaError || !cota?.numero_cota || cota.contemplada || ["cancelada", "contemplada"].includes(cota.status)) {
    throw new ErroValidacaoLance("A cota não está disponível para nova oferta.");
  }

  const venda = Array.isArray(cota.venda) ? cota.venda[0] : cota.venda;
  const cliente = Array.isArray(venda?.cliente) ? venda.cliente[0] : venda?.cliente;
  if (!venda || venda.status === "cancelada" || cliente?.nao_executar_lance_automatico) {
    throw new ErroValidacaoLance("A venda ou o cliente está bloqueado para lances automáticos.");
  }
  const { data: participante, error: participanteError } = await supabase.from("participantes_comerciais")
    .select("id, escopo_visualizacao").eq("empresa_id", empresaAtiva.id).eq("usuario_id", usuario.id).maybeSingle();
  if (participanteError || (participante && ["VINCULADOS", "CRIADOS", "VINCULADOS_OU_CRIADOS"].includes(participante.escopo_visualizacao)
    && participante.id !== cota.participante_comercial_id)) {
    throw new ErroValidacaoLance("A cota não está no seu escopo operacional.");
  }

  const admin = createAdminClient();
  const [estrategiaRes, robosRes] = await Promise.all([
    admin.from("cota_estrategias_lance")
      .select("updated_at, ativa, lance_livre_ativo, lance_fixo_ativo, segundo_lance_fixo_ativo")
      .eq("empresa_id", empresaAtiva.id).eq("cota_definitiva_id", cotaId).maybeSingle(),
    admin.from("robo_configuracoes")
      .select("id, portal_tipo, administradora_id, configuracao_tarefas")
      .eq("empresa_id", empresaAtiva.id).eq("ativo", true).eq("modo", "PRODUCAO").eq("portal_tipo", "RACON")
      .eq("configuracao_tarefas->>tipo_rotina", "FRANQUIA_LANCES_AUTOMATICOS"),
  ]);
  const estrategia = estrategiaRes.data;
  if (estrategiaRes.error || !estrategia?.ativa ||
    !(estrategia.lance_livre_ativo || estrategia.lance_fixo_ativo || estrategia.segundo_lance_fixo_ativo)) {
    throw new ErroValidacaoLance("Para solicitar a oferta, salve uma estratégia ativa com lance livre, fixo ou segundo fixo.");
  }
  if (Date.parse(estrategia.updated_at) !== Date.parse(estrategiaAtualizadaEm)) {
    throw new ErroValidacaoLance("A estratégia foi alterada. Reabra a cota e revise os valores.");
  }

  const robos = (robosRes.data ?? []).filter((robo) => {
    const config = robo.configuracao_tarefas;
    return cota.robo_boleto_login && cota.administradora_id === robo.administradora_id
      && config?.robo_boleto_login === cota.robo_boleto_login
      && (!config.empresa_dados_id || config.empresa_dados_id === empresaAtiva.id)
      && !Array.isArray(config.cotas_alvo_ids);
  });
  if (robosRes.error || robos.length !== 1) throw new ErroValidacaoLance("Não foi encontrado um único robô ativo para a conta operacional da cota.");
  const [robo] = robos;

  const { data: anterior, error: anteriorError } = await admin.from("robo_execucoes")
    .select("id, status, detalhes").eq("empresa_id", empresaAtiva.id).eq("robo_config_id", robo.id)
    .contains("detalhes", { cotas_alvo_ids: [cotaId], tipo_solicitacao: "RENOVACAO_ANTECIPADA" })
    .order("iniciado_em", { ascending: false }).limit(1).maybeSingle();
  if (anteriorError) throw new ErroValidacaoLance("Não foi possível conferir a fila da cota.");
  if (anterior && ["PENDENTE", "PROCESSANDO"].includes(anterior.status)) {
    return { execucaoId: anterior.id, jaNaFila: true };
  }
  const chave = "renovar-lance:" + cotaId + ":" + estrategiaAtualizadaEm + ":" + (anterior?.id ?? "primeira");
  const { data: execucao, error } = await admin.from("robo_execucoes").insert({
    empresa_id: empresaAtiva.id, robo_config_id: robo.id, portal_tipo: robo.portal_tipo,
    status: "PENDENTE", origem: "UI_MANUAL", dry_run: false, iniciado_por: usuario.id,
    detalhes: {
      agendamento_chave: chave,
      tipo_solicitacao: "RENOVACAO_ANTECIPADA",
      cotas_alvo_ids: [cotaId],
      parametros: { renovacao_antecipada_versao: estrategia.updated_at, retomar_modalidades_pendentes: true },
      logs: [{ ts: new Date().toISOString(), msg: "Nova oferta solicitada para uma única cota em Lances e Estratégias." }],
    },
  }).select("id").single();
  if (error?.code === "23505") {
    const { data: repetida } = await admin.from("robo_execucoes").select("id")
      .eq("empresa_id", empresaAtiva.id).eq("robo_config_id", robo.id)
      .contains("detalhes", { agendamento_chave: chave }).maybeSingle();
    if (repetida) return { execucaoId: repetida.id, jaNaFila: true };
  }
  if (error || !execucao) throw new ErroValidacaoLance("Não foi possível colocar a oferta na fila.");
  revalidatePath("/erp/robos");
  return { execucaoId: execucao.id, jaNaFila: false };
}

export async function confirmarLanceOperacionalAction(cotaId: string, observacao?: string) {
  const { empresaAtiva } = await requireErpRouteAccess("lances");
  if (!empresaAtiva?.id) throw new Error("Empresa ativa não encontrada.");

  const adminSupabase = createAdminClient();
  const { error } = await adminSupabase.rpc("rpc_confirmar_lance_cota", {
    p_empresa_id: empresaAtiva.id,
    p_cota_id: cotaId,
    p_observacao: observacao || null,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/erp/lances");
  revalidatePath("/erp");
}

export async function revogarConfirmacaoLanceOperacionalAction(cotaId: string, motivo: string) {
  const { empresaAtiva } = await requireErpRouteAccess("lances");
  if (!empresaAtiva?.id) throw new Error("Empresa ativa não encontrada.");

  const adminSupabase = createAdminClient();
  const { error } = await adminSupabase.rpc("rpc_revogar_confirmacao_lance_cota", {
    p_empresa_id: empresaAtiva.id,
    p_cota_id: cotaId,
    p_motivo: motivo,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/erp/lances");
  revalidatePath("/erp");
}

export async function alterarStatusCotaLanceAction(
  cotaId: string,
  status: "contemplada" | "cancelada",
) {
  const { empresaAtiva, usuario } = await requireErpRouteAccess("lances");
  if (!empresaAtiva?.id) throw new Error("Empresa ativa não encontrada.");

  await registrarStatusOperacionalCota({
    empresaId: empresaAtiva.id, usuarioId: usuario.id, cotaId, status, tela: "Lances e Estratégias",
  });

  revalidatePath("/erp/lances");
  revalidatePath("/erp/lances", "page");
  revalidatePath("/erp/vendas");
  revalidatePath("/erp");
}

function dataCalendarioValida(data: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const valor = new Date(data + "T00:00:00Z");
  return Number.isFinite(valor.getTime()) && valor.toISOString().slice(0, 10) === data;
}

export async function desmarcarContemplacaoLanceAction(cotaId: string, dataAssembleia: string) {
  const { empresaAtiva, usuario } = await requireErpRouteAccess("lances");
  const supabase = await createClient();
  const { data: cota, error } = await supabase.from("cotas_definitivas")
    .select("id, grupo_id, numero_cota, contemplada, status, data_contemplacao, tipo_contemplacao, participante_comercial_id")
    .eq("empresa_id", empresaAtiva.id).eq("id", cotaId).maybeSingle();
  if (error || !cota?.grupo_id || !cota.numero_cota || !cota.contemplada || cota.status === "cancelada") {
    throw new Error("A cota contemplada não está disponível para registrar a recusa.");
  }
  if (cota.tipo_contemplacao === "SORTEIO") throw new Error("Esta ação é exclusiva para contemplação por lance.");
  const data = cota.data_contemplacao ?? dataAssembleia;
  if (!dataCalendarioValida(data)) throw new Error("Informe a data da assembleia em que ocorreu a contemplação.");

  const { data: participante, error: erroParticipante } = await supabase.from("participantes_comerciais")
    .select("id, escopo_visualizacao").eq("empresa_id", empresaAtiva.id).eq("usuario_id", usuario.id).maybeSingle();
  if (erroParticipante || (participante && ["VINCULADOS", "CRIADOS", "VINCULADOS_OU_CRIADOS"].includes(participante.escopo_visualizacao)
    && participante.id !== cota.participante_comercial_id)) {
    throw new Error("A cota não está no seu escopo operacional.");
  }
  const admin = createAdminClient();
  const candidatas = [];
  for (let inicio = 0; ; inicio += 500) {
    const { data: pagina, error: erroCarteira } = await admin.from("cotas_definitivas").select("id, numero_cota")
      .eq("empresa_id", empresaAtiva.id).eq("grupo_id", cota.grupo_id).neq("status", "cancelada")
      .order("id").range(inicio, inicio + 499);
    if (erroCarteira) throw new Error("Não foi possível conferir a identidade da cota.");
    candidatas.push(...(pagina ?? []).filter((row) => row.numero_cota &&
      normalizarCotaContemplacao(row.numero_cota) === normalizarCotaContemplacao(cota.numero_cota)));
    if ((pagina?.length ?? 0) < 500) break;
  }
  if (candidatas.length !== 1 || candidatas[0].id !== cota.id) {
    throw new Error("Há mais de um cadastro para esse número no grupo. Confira a cota antes de desmarcar.");
  }

  const { error: erroRecusa } = await supabase.rpc("rpc_registrar_recusa_contemplacao", {
    p_empresa_id: empresaAtiva.id, p_grupo_id: cota.grupo_id, p_numero_cota: cota.numero_cota,
    p_data: data, p_modalidade: cota.tipo_contemplacao || "LANCE",
  });
  if (erroRecusa) throw new Error(erroRecusa.message);
  const { data: atualizada, error: erroStatus } = await supabase.from("cotas_definitivas")
    .select("status, contemplada").eq("empresa_id", empresaAtiva.id).eq("id", cota.id).maybeSingle();
  if (erroStatus || atualizada?.status !== "ativa" || atualizada.contemplada) {
    throw new Error("Não foi possível confirmar o retorno da cota ao status ativo.");
  }
  revalidatePath("/erp/lances");
  revalidatePath("/erp/assembleias");
  revalidatePath("/erp/vendas");
  revalidatePath("/admin/vendas");
}

export type BidState = { ok: boolean; message: string };

export async function salvarEstrategiaLanceAction(
  _previous: BidState,
  formData: FormData
): Promise<BidState> {
  try {
    const resultado = await salvarEstrategiaLanceCompletaAction(formData);
    if (!resultado.ok) return { ok: false, message: resultado.mensagem };
    return { ok: true, message: "Estratégia salva; histórico preservado." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Erro ao salvar estratégia.",
    };
  }
}
