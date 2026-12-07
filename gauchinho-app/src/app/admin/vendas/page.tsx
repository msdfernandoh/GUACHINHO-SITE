import { getCurrentTenantContext } from "@/lib/tenant/context";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { unstable_noStore as noStore } from "next/cache";
import {
  ErpVendasHubView,
  type VendaItem,
  type CotaItem,
  type ParticipanteSimples,
  type VinculoPerfilSimples,
} from "@/components/erp/vendas/erp-vendas-hub-view";

function normalizarCompetenciaBoleto(valor: unknown) {
  const texto = String(valor ?? "").trim();
  if (/^\d{4}-\d{2}$/.test(texto)) return texto;
  const brasileira = texto.match(/^(\d{2})\/(\d{4})$/);
  return brasileira ? `${brasileira[2]}-${brasileira[1]}` : texto;
}

async function carregarPaginas<T>(
  consultar: (inicio: number, fim: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
  mensagemErro: string,
) {
  const tamanhoPagina = 500;
  const registros: T[] = [];
  for (let inicio = 0; ; inicio += tamanhoPagina) {
    const { data, error } = await consultar(inicio, inicio + tamanhoPagina - 1);
    if (error || !data) throw new Error(mensagemErro);
    for (const registro of data) registros.push(registro);
    if (data.length < tamanhoPagina) return registros;
  }
}

export default async function AdminVendasPage() {
  noStore();
  const { empresaAtiva, vinculos } = await getCurrentTenantContext();
  if (!empresaAtiva) notFound();
  const empresaId = empresaAtiva.id;
  const empresaNome = empresaAtiva?.nome_fantasia ?? empresaAtiva?.razao_social ?? "Consórcios";

  const vinculo = (vinculos ?? []).find((item) => item.empresa_id === empresaId);
  const papelNome = vinculo?.papel?.nome?.toLowerCase() ?? "";
  const isMaster = papelNome.includes("master") || papelNome.includes("admin") || papelNome.includes("gestor");

  const admin = createAdminClient({ noStore: true });

  const [vendasDados, cotasDados, participantesRes, vinculosRes, modalidadesRes, regrasPartRes, regrasFranqRes, prevFranqRes, prevPartRes, metasRes, boletosEnviosRes, cotasBoletosRes, roboConfigsRes] = await Promise.all([
    carregarPaginas((inicio, fim) => admin
      .from("vendas")
      .select(`
        *,
        cliente:clientes(nome,cpf_cnpj,email,telefone,retirar_boleto_automatico,nao_executar_boleto_automatico),
        grupo:grupos_consorcio(codigo_grupo,modalidade:administradora_modalidades_comissao(codigo,nome)),
        cotas_definitivas(id,numero_cota,status),
        participante:participantes_comerciais!vendas_participante_comercial_id_fkey(id,nome,nome_exibicao)
      `)
      .eq("empresa_id", empresaId)
      .order("created_at", { ascending: false })
      .order("id")
      .range(inicio, fim), "Não foi possível carregar as vendas da empresa."),
    carregarPaginas((inicio, fim) => admin
      .from("cotas_definitivas")
      .select("*")
      .eq("empresa_id", empresaId)
      .order("created_at", { ascending: false })
      .order("id")
      .range(inicio, fim), "Não foi possível carregar as cotas definitivas da empresa."),
    admin
      .from("participantes_comerciais")
      .select("id,nome,nome_exibicao")
      .eq("empresa_id", empresaId)
      .eq("status", "ATIVO")
      .order("nome"),
    admin
      .from("participante_comissao_perfis")
      .select("id,participante_id,papel_tipo,perfil_id,override_percentual,perfil:comissao_perfis(id,nome,papel_base)")
      .eq("empresa_id", empresaId)
      .eq("ativo", true),
    admin
      .from("administradora_modalidades_comissao")
      .select("id,administradora_id,codigo,nome,ativo")
      .eq("ativo", true)
      .order("nome"),
    admin
      .from("comissao_regras_participantes")
      .select("id,perfil_id,programa_id,percentual_comissao,seguir_cronograma_franquia,etapas_cronograma,base_v2,status")
      .eq("empresa_id", empresaId)
      .eq("ativa", true),
    admin
      .from("comissao_regras_franquia")
      .select("id,programa_id,percentual_total_comissao,tipo_administradora_id,modalidade_comissao_id,ativa,configuracao_homologada")
      .or(`empresa_id.eq.${empresaId},empresa_id.is.null`)
      .eq("ativa", true),
    admin.from("comissao_previsoes_franquia").select("venda_id,valor_bruto,valor_previsto").eq("empresa_id",empresaId).neq("status","cancelada"),
    admin.from("comissao_previsoes_participantes").select("venda_id,valor_previsto").eq("empresa_id",empresaId).neq("status","cancelada"),
    admin.from("metas_comerciais").select("id,indicador,valor_meta,data_inicio,data_fim,alvo_tipo").eq("empresa_id",empresaId).eq("indicador","valor_credito_vendido").eq("alvo_tipo","empresa"),
    admin.from("vendas_boletos_envios").select("*").eq("empresa_id", empresaId).order("created_at", { ascending: false }),
    admin.from("cotas_boletos").select("*").eq("empresa_id", empresaId).order("created_at", { ascending: false }),
    admin.from("robo_configuracoes").select("id,configuracao_tarefas,ativo")
      .or(`empresa_id.eq.${empresaId},configuracao_tarefas->>empresa_dados_id.eq.${empresaId}`)
      .order("id"),
  ]);

  const participantes = (participantesRes.data ?? []) as ParticipanteSimples[];
  const vinculosPerfis = ((vinculosRes.data ?? []) as unknown) as VinculoPerfilSimples[];
  const modalidades = (modalidadesRes.data ?? []) as Array<{
    id: string;
    administradora_id: string | null;
    codigo: string;
    nome: string;
    ativo: boolean;
  }>;
  const participantesMap = new Map(participantes.map((p) => [p.id, p.nome_exibicao || p.nome]));
  const franquiaPorVenda = new Map<string,number>();
  for (const item of prevFranqRes.data ?? []) franquiaPorVenda.set(item.venda_id,(franquiaPorVenda.get(item.venda_id)??0)+Number(item.valor_bruto??item.valor_previsto));
  const participantesPorVenda = new Map<string,number>();
  for (const item of prevPartRes.data ?? []) participantesPorVenda.set(item.venda_id,(participantesPorVenda.get(item.venda_id)??0)+Number(item.valor_previsto));

  const vendas: VendaItem[] = vendasDados.map((v) => {
    const cotasDaVenda = Array.isArray(v.cotas_definitivas) ? v.cotas_definitivas : v.cotas_definitivas ? [v.cotas_definitivas] : [];
    const cotaPrincipal = cotasDaVenda[0] || null;
    const cliente = Array.isArray(v.cliente) ? v.cliente[0] : v.cliente;
    const grupo = Array.isArray(v.grupo) ? v.grupo[0] : v.grupo;
    const grupoModalidade = Array.isArray(grupo?.modalidade) ? grupo?.modalidade[0] : grupo?.modalidade;
    const participante = Array.isArray(v.participante) ? v.participante[0] : v.participante;

    const modalidadeMatch = modalidades.find(
      (m) => m.id === v.modalidade_comissao_id || m.id === v.snapshot_venda?.modalidade_comissao_id
    );

    const tipoVendaCodigo =
      v.snapshot_venda?.tipo_venda ||
      v.snapshot_venda?.dados_simulacao?.tipo_venda ||
      modalidadeMatch?.codigo;

    const tipoNegociacao =
      v.snapshot_venda?.tipo_negociacao ||
      (tipoVendaCodigo === "REDUZIDA_60_99" ? "Reduzida 60%" : tipoVendaCodigo === "REDUZIDA_ABAIXO_59" ? "Abaixo de 59%" : tipoVendaCodigo === "INTEGRAL" ? "Integral" : null) ||
      modalidadeMatch?.nome ||
      v.snapshot_venda?.modalidade_nome ||
      grupoModalidade?.nome ||
      "Integral";

    const qtdCotas = Number(
      v.quantidade_cotas ||
      v.snapshot_venda?.quantidade_cotas ||
      v.snapshot_venda?.quantidade ||
      cotasDaVenda.length ||
      1
    );

    return {
      id: v.id,
      grupo_id: v.grupo_id || null,
      cliente_nome: cliente?.nome || v.cliente_nome || "Cliente",
      cliente_cpf_cnpj: cliente?.cpf_cnpj || v.cliente_cpf_cnpj || null,
      cliente_email: cliente?.email || v.cliente_email || null,
       cliente_telefone: cliente?.telefone || v.cliente_telefone || null,
       retirar_boleto_automatico: cliente?.retirar_boleto_automatico === true,
       nao_executar_boleto_automatico: cliente?.nao_executar_boleto_automatico === true,
      valor_credito: Number(v.valor_credito),
      prazo: Number(v.prazo),
      parcela: Number(v.parcela),
      quantidade_cotas: qtdCotas,
      tipo_negociacao: tipoNegociacao,
      status: v.status,
      data_venda: v.data_venda,
      created_at: v.created_at,
      data_primeira_parcela: v.data_primeira_parcela || null,
      data_segunda_parcela: v.data_segunda_parcela || null,
      modalidade_comissao_id: v.modalidade_comissao_id || (v.snapshot_venda as any)?.modalidade_comissao_id || null,
      participante_comercial_id: v.participante_comercial_id || null,
      participante_secundario_id: v.participante_secundario_id || null,
      participante_secundario_fracao_percentual: v.participante_secundario_fracao_percentual ? Number(v.participante_secundario_fracao_percentual) : null,
      perfil_principal_id: v.perfil_principal_id || (v.snapshot_venda as any)?.perfil_principal_id || null,
      perfil_secundario_id: v.perfil_secundario_id || (v.snapshot_venda as any)?.perfil_secundario_id || null,
      snapshot_venda: { ...v.snapshot_venda, somente_controle: v.somente_controle === true },
      consultor_nome: participante?.nome_exibicao || participante?.nome || (v.participante_comercial_id ? participantesMap.get(v.participante_comercial_id) : undefined),
      secundario_nome: v.participante_secundario_id ? participantesMap.get(v.participante_secundario_id) : undefined,
      cota_numero: cotaPrincipal?.numero_cota || v.snapshot_venda?.numero_cota || null,
      cota_id: cotaPrincipal?.id || null,
      grupo_codigo: grupo?.codigo_grupo || v.numero_grupo || v.snapshot_venda?.numero_grupo || "1463",
      comissoes_geradas: participantesPorVenda.get(v.id) ?? 0,
      valor_empresa: franquiaPorVenda.get(v.id) ?? 0,
    };
  });

  const vendasMap = new Map(vendas.map((v) => [v.id, v]));
  const cotasMap = new Set(cotasDados.map((c) => c.venda_id));
  const cotas: CotaItem[] = cotasDados.map((c) => {
    const venda = vendasMap.get(c.venda_id);

    return {
      id: c.id,
      grupo_id: c.grupo_id || venda?.grupo_id || null,
      venda_id: c.venda_id,
      numero_grupo: venda?.grupo_codigo || c.numero_grupo || "1463",
      numero_cota: c.numero_cota || null,
      valor_credito: Number(c.valor_credito),
      prazo: Number(c.prazo),
      parcela: Number(c.parcela),
      status: c.status,
      ordem_cota: Number(c.ordem_cota || 1),
      contemplada: c.status === "contemplada",
      cliente_nome: venda?.cliente_nome || c.snapshot_cota?.cliente_nome || undefined,
       consultor_nome: venda?.consultor_nome,
       robo_boleto_login: c.robo_boleto_login || null,
       retirar_boleto_automatico: venda?.retirar_boleto_automatico === true,
    };
  });

  // Adiciona fallback para vendas que já foram confirmadas para que apareçam também em cotas
  vendas.forEach((v) => {
    if (!cotasMap.has(v.id)) {
      cotas.push({
        id: v.cota_id || `venda-cota-${v.id}`,
        grupo_id: v.grupo_id,
        venda_id: v.id,
        numero_grupo: v.grupo_codigo || "1463",
        numero_cota: v.cota_numero || null,
        valor_credito: v.valor_credito,
        prazo: v.prazo,
        parcela: v.parcela,
        status: v.status === "confirmada" ? "ativa" : v.status,
        contemplada: false,
        cliente_nome: v.cliente_nome,
        consultor_nome: v.consultor_nome,
      });
    }
  });

  // Consolidação de boletos das tabelas vendas_boletos_envios e cotas_boletos
  const boletosMap = new Map<string, any>();
  const urlPublicaBoleto = (path: string | null | undefined) =>
    path ? admin.storage.from("boletos-cotas").getPublicUrl(path).data.publicUrl : null;
  for (const b of (boletosEnviosRes?.data ?? [])) {
    const competenciaNormalizada = normalizarCompetenciaBoleto(b.competencia);
    const key = `${b.venda_id}_${b.cota_id || "sem-cota"}_${competenciaNormalizada}`;
    boletosMap.set(key, {
      ...b,
      competencia: competenciaNormalizada,
      arquivo_url: b.arquivo_url || urlPublicaBoleto(b.arquivo_storage_path),
    });
  }

  for (const cb of (cotasBoletosRes?.data ?? [])) {
    const compIso = normalizarCompetenciaBoleto(cb.competencia);

    const key = `${cb.venda_id}_${cb.cota_definitiva_id || "sem-cota"}_${compIso}`;
    const existing = boletosMap.get(key);
    if (existing) {
      if (!existing.arquivo_url && (cb.arquivo_url || cb.arquivo_storage_path)) {
        existing.arquivo_url = cb.arquivo_url || urlPublicaBoleto(cb.arquivo_storage_path);
      }
      if (!existing.qr_code_pix && cb.qr_code_pix) existing.qr_code_pix = cb.qr_code_pix;
      if (!existing.linha_digitavel && cb.linha_digitavel) existing.linha_digitavel = cb.linha_digitavel;
      if (!existing.arquivo_storage_path && cb.arquivo_storage_path) existing.arquivo_storage_path = cb.arquivo_storage_path;
    } else {
      boletosMap.set(key, {
        id: cb.id,
        empresa_id: cb.empresa_id,
        venda_id: cb.venda_id,
        cota_id: cb.cota_definitiva_id,
        competencia: compIso,
        status_boleto: cb.status === "ENVIADO_WHATSAPP" ? "enviado" : "baixado",
        baixado_em: cb.created_at,
        baixado_por_nome: "Robô Newcon Franquia",
        arquivo_storage_path: cb.arquivo_storage_path,
        arquivo_url: cb.arquivo_url || urlPublicaBoleto(cb.arquivo_storage_path),
        qr_code_pix: cb.qr_code_pix,
        linha_digitavel: cb.linha_digitavel,
        valor: cb.valor,
        vencimento: cb.vencimento,
        numero_grupo: cb.numero_grupo,
        numero_cota: cb.numero_cota,
        origem: cb.origem,
        canal: "whatsapp",
        created_at: cb.created_at,
      });
    }
  }

  const boletosConsolidados = Array.from(boletosMap.values());
  const robosBoletosPorLogin: Record<string, string> = {};
  for (const robo of roboConfigsRes.data ?? []) {
    const tarefas = robo.configuracao_tarefas;
    const login = tarefas?.robo_boleto_login;
    if (robo.ativo === true && tarefas?.tipo_rotina === "FRANQUIA_DOWNLOAD_BOLETOS" &&
        (!tarefas.empresa_dados_id || tarefas.empresa_dados_id === empresaId) &&
        !Array.isArray(tarefas.cotas_alvo_ids) &&
        (login === "RACON_FERNANDO" || login === "GAUCHINHO_ERONI")) {
      robosBoletosPorLogin[login] ??= robo.id;
    }
  }

  return (
    <main className="p-6">
      <ErpVendasHubView
        vendas={vendas}
        cotas={cotas}
        participantes={participantes}
        vinculosPerfis={vinculosPerfis}
        modalidades={((modalidadesRes.data ?? []) as any)}
        regrasParticipantes={((regrasPartRes.data ?? []) as any)}
        regrasFranquia={((regrasFranqRes.data ?? []) as any)}
        empresaNome={empresaNome}
        isMaster={isMaster}
        metas={(metasRes.data ?? []).map((meta) => ({ valor: Number(meta.valor_meta), inicio: meta.data_inicio, fim: meta.data_fim }))}
        boletosEnvios={boletosConsolidados as any}
        robosBoletosPorLogin={robosBoletosPorLogin}
      />
    </main>
  );
}
