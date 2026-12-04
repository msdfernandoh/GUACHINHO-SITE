"use server";

import { revalidatePath } from "next/cache";
import { registrarStatusOperacionalCota } from "@/lib/erp/status-operacional-cota";
import { requireErpRouteAccess } from "@/lib/erp/erp-acesso-server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { requireTenantPermission } from "@/lib/tenant/context";
import { isPlatformSuperadmin } from "@/lib/auth/is-superadmin";
import { createHash } from "node:crypto";

function val(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

async function requireVendaWrite() {
  await requireErpRouteAccess("vendas");
  return requireTenantPermission("formalizar_vendas");
}

async function requireVendaMaster() {
  const context = await requireVendaWrite();
  const isAdminEmpresa = context.vinculoAtivo.papel?.codigo === "admin_empresa";
  if (!isAdminEmpresa && !(await isPlatformSuperadmin())) {
    throw new Error("Apenas o administrador da empresa pode executar esta operação crítica.");
  }
  return context;
}

export async function masterAtualizarVendaAction(formData: FormData) {
  const { empresaAtiva } = await requireVendaMaster();
  if (!empresaAtiva) throw new Error("Tenant não identificado.");

  const vendaId = val(formData, "venda_id");
  const numeroGrupo = val(formData, "numero_grupo");
  const numeroCota = val(formData, "numero_cota");
  const quantidadeCotas = val(formData, "quantidade_cotas");
  const valorCredito = val(formData, "valor_credito");
  const valorParcela = val(formData, "valor_parcela");
  const prazo = val(formData, "prazo");
  const principalId = val(formData, "participante_principal_id") || null;
  const secundarioId = val(formData, "participante_secundario_id") || null;
  const fracao = val(formData, "fracao_secundario");
  const perfilPrincipalId = val(formData, "perfil_principal_id") || null;
  const perfilSecundarioId = val(formData, "perfil_secundario_id") || null;
  const modalidadeComissaoId = val(formData, "modalidade_comissao_id") || null;
  const tipoVenda = val(formData, "tipo_venda") || "INTEGRAL";
  const dataPrimeira = val(formData, "data_primeira_parcela") || null;
  const dataSegunda = val(formData, "data_segunda_parcela") || null;
  const recalcular = formData.get("recalcular_futuras") === "on" || formData.get("recalcular_futuras") === "true";

  const admin = createAdminClient();

  const { data: vendaAtual, error: vendaAtualError } = await admin.from("vendas")
    .select("participante_comercial_id,somente_controle,snapshot_venda")
    .eq("id", vendaId).eq("empresa_id", empresaAtiva.id).maybeSingle();
  if (vendaAtualError || !vendaAtual) return { ok: false, mensagem: "Não foi possível localizar a venda nesta empresa." };
  if (formData.has("consultor_anterior") && principalId !== (val(formData, "consultor_anterior") || null)) {
    if (!principalId) return { ok: false, mensagem: "Selecione o novo consultor principal." };
    const { error } = await admin.rpc("rpc_master_transferir_consultor_venda", {
      p_empresa_id: empresaAtiva.id, p_venda_id: vendaId,
      p_consultor_anterior: val(formData, "consultor_anterior") || null,
      p_consultor_id: principalId, p_perfil_id: perfilPrincipalId,
    });
    if (error) {
      console.error("Falha na transferência de consultor", { codigo: error.code, mensagem: error.message });
      return { ok: false, mensagem: error.code === "P0001" ? error.message : "Não foi possível transferir o consultor." };
    }
    for (const path of ["/erp/vendas", "/admin/vendas", "/erp/minhas-comissoes", "/erp/comissoes"]) revalidatePath(path);
    return { ok: true, mensagem: "Consultor e comissões em aberto atualizados." };
  }

  if (principalId !== vendaAtual.participante_comercial_id) return { ok: false, mensagem: "O consultor mudou. Atualize a tela e tente novamente." };

  // 1. Atualiza dados da venda (incluindo modalidade de venda e snapshot)
  const vendaUpdatePayload: Record<string, unknown> = {
    participante_comercial_id: principalId,
    participante_secundario_id: secundarioId,
    participante_secundario_fracao_percentual: secundarioId && fracao ? Number(fracao) : null,
    perfil_principal_id: perfilPrincipalId,
    perfil_secundario_id: perfilSecundarioId,
    data_primeira_parcela: dataPrimeira,
    data_segunda_parcela: dataSegunda,
    updated_at: new Date().toISOString(),
  };

  if (valorCredito) vendaUpdatePayload.valor_credito = Number(valorCredito);
  if (valorParcela) vendaUpdatePayload.parcela = Number(valorParcela);
  if (prazo) vendaUpdatePayload.prazo = Number(prazo);

  if (modalidadeComissaoId && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(modalidadeComissaoId)) {
    vendaUpdatePayload.modalidade_comissao_id = modalidadeComissaoId;
  }

  const currentVenda = vendaAtual;
  if (currentVenda) {
    vendaUpdatePayload.snapshot_venda = {
      ...(currentVenda.snapshot_venda || {}),
      numero_grupo: numeroGrupo || currentVenda.snapshot_venda?.numero_grupo,
      numero_cota: numeroCota || currentVenda.snapshot_venda?.numero_cota,
      quantidade_cotas: quantidadeCotas ? Number(quantidadeCotas) : currentVenda.snapshot_venda?.quantidade_cotas || 1,
      modalidade_comissao_id: modalidadeComissaoId,
      tipo_venda: tipoVenda,
      tipo_negociacao: tipoVenda === "REDUZIDA_60_99" ? "Reduzida 60%" : tipoVenda === "REDUZIDA_ABAIXO_59" ? "Abaixo de 59%" : "Integral",
    };
  }

  const { error: vendaUpdateError } = await admin
    .from("vendas")
    .update(vendaUpdatePayload)
    .eq("id", vendaId)
    .eq("empresa_id", empresaAtiva.id);
  if (vendaUpdateError) throw new Error(vendaUpdateError.message);

  // 2. Atualiza número da cota e grupo se fornecido
  const cotaPayload: Record<string, unknown> = {
    participante_comercial_id: principalId,
    updated_at: new Date().toISOString(),
  };
  if (numeroCota !== undefined) {
    cotaPayload.numero_cota = numeroCota ? numeroCota.trim() : null;
  }
  if (numeroGrupo) {
    cotaPayload.numero_grupo = numeroGrupo.trim();
  }
  if (valorCredito) cotaPayload.valor_credito = Number(valorCredito);
  if (valorParcela) cotaPayload.parcela = Number(valorParcela);
  if (prazo) cotaPayload.prazo = Number(prazo);

  const { error: cotaUpdateError } = await admin
    .from("cotas_definitivas")
    .update(cotaPayload)
    .eq("venda_id", vendaId)
    .eq("empresa_id", empresaAtiva.id);
  if (cotaUpdateError) throw new Error(cotaUpdateError.message);

  // 3. A RPC autenticada substitui as previsões dentro de uma única transação.
  // Não apague antes: se a geração falhar, o PostgreSQL preserva o cronograma anterior.
  if (recalcular && !vendaAtual.somente_controle) {
    const db = await createClient();
    const { error: recalculoError } = await db.rpc("rpc_gerar_previsoes_comissao_v2", {
      p_empresa_id: empresaAtiva.id,
      p_venda_id: vendaId,
      p_idempotency_key: `recalculo_master:${vendaId}:${Date.now()}`
    });
    if (recalculoError) throw new Error(`Não foi possível recalcular as comissões: ${recalculoError.message}`);

    // O motor calcula o total agregado da venda. Em vendas multicotas, cada
    // cota recebe seu próprio cronograma sem alterar o total geral.
    const { error: distribuicaoError } = await admin.rpc("distribuir_previsoes_por_cota", {
      p_empresa_id: empresaAtiva.id,
      p_venda_id: vendaId,
    });
    if (distribuicaoError) {
      throw new Error(`As comissões foram recalculadas, mas não puderam ser separadas por cota: ${distribuicaoError.message}`);
    }
  }

  revalidatePath("/erp/vendas");
  revalidatePath("/admin/vendas");
  revalidatePath("/erp/minhas-comissoes");
  revalidatePath("/erp/comissoes");
  return { ok: true };
}

export async function cancelarCotaEstornoAction(formData: FormData) {
  const { empresaAtiva } = await requireVendaWrite();
  if (!empresaAtiva) throw new Error("Tenant não identificado.");

  const cotaId = val(formData, "cota_id");
  const motivo = val(formData, "motivo") || "Cancelamento de cota solicitado pelo cliente.";

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("rpc_cancelar_cota_com_estorno", {
    p_empresa_id: empresaAtiva.id,
    p_cota_id: cotaId,
    p_motivo: motivo,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/erp/vendas");
  revalidatePath("/erp/minhas-comissoes");
  revalidatePath("/erp/comissoes");
  return { ok: true, data };
}

export async function marcarCotaCanceladaAction(formData: FormData) {
  const { empresaAtiva, usuario } = await requireVendaWrite();
  const cotaId = val(formData, "cota_id");
  if (!cotaId) throw new Error("Informe a cota definitiva.");

  const { data: cota, error } = await createAdminClient()
    .from("cotas_definitivas")
    .select("status")
    .eq("id", cotaId)
    .eq("empresa_id", empresaAtiva.id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!cota) throw new Error("Cota não encontrada para a empresa ativa.");
  if (cota.status !== "cancelada") {
    await registrarStatusOperacionalCota({
      empresaId: empresaAtiva.id,
      usuarioId: usuario.id,
      cotaId,
      status: "cancelada",
      statusAnterior: cota.status,
      tela: "Vendas e Cotas",
    });
  }

  revalidatePath("/erp/vendas");
  revalidatePath("/admin/vendas");
  revalidatePath("/erp/assembleias");
  revalidatePath("/erp/lances");
}

export async function masterExcluirOuEstornarVendaAction(formData: FormData) {
  const { empresaAtiva } = await requireVendaMaster();
  if (!empresaAtiva) throw new Error("Tenant não identificado.");

  const vendaId = val(formData, "venda_id");
  const acao = val(formData, "acao"); // "EXCLUIR" ou "ESTORNAR"
  const confirmacao = val(formData, "confirmacao_texto");
  const cancelarPagas = formData.get("cancelar_pagas") === "true";
  const motivo = val(formData, "motivo") || "Ação administrativa do usuário Master.";

  if (acao === "EXCLUIR" && confirmacao !== "EXCLUIR") {
    throw new Error('Para confirmar a exclusão definitiva, você deve digitar "EXCLUIR".');
  }

  const admin = createAdminClient();
  const { error } = await admin.rpc("rpc_master_excluir_ou_estornar_venda", {
    p_empresa_id: empresaAtiva.id,
    p_venda_id: vendaId,
    p_acao: acao,
    p_cancelar_comissoes_pagas: cancelarPagas,
    p_motivo: motivo,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/erp/vendas");
  revalidatePath("/erp/contratacoes");
  revalidatePath("/erp/minhas-comissoes");
  revalidatePath("/erp/comissoes");
  revalidatePath("/erp/repasse-franquia");
  return { ok: true, acao };
}

export async function atualizarNumeroCotaAction(formData: FormData) {
  const { empresaAtiva } = await requireVendaWrite();
  if (!empresaAtiva) throw new Error("Tenant não identificado.");

  const cotaId = val(formData, "cota_id");
  const numeroCota = val(formData, "numero_cota");

  const admin = createAdminClient();
  const { error } = await admin
    .from("cotas_definitivas")
    .update({ numero_cota: NULLIF_OR_VAL(numeroCota), updated_at: new Date().toISOString() })
    .eq("id", cotaId)
    .eq("empresa_id", empresaAtiva.id);

  if (error) throw new Error(error.message);

  revalidatePath("/erp/vendas");
  return { ok: true };
}

export async function atualizarControleBoletoCotaAction(formData: FormData) {
  const { empresaAtiva } = await requireVendaWrite();
  if (!empresaAtiva) throw new Error("Tenant não identificado.");

  const cotaId = val(formData, "cota_id");
  const login = val(formData, "robo_boleto_login") || null;
  const retirar = formData.get("retirar_boleto_automatico") === "true";
  if (!cotaId) throw new Error("Cota obrigatória.");
  if (login && !["GAUCHINHO_ERONI", "RACON_FERNANDO"].includes(login)) {
    throw new Error("Login de boleto inválido.");
  }

  const admin = createAdminClient();
  const { data: cota, error: cotaError } = await admin
    .from("cotas_definitivas")
    .select("id, venda_id, empresa_id")
    .eq("id", cotaId)
    .eq("empresa_id", empresaAtiva.id)
    .maybeSingle();
  if (cotaError) throw new Error(cotaError.message);
  if (!cota) throw new Error("Cota não encontrada na empresa ativa.");

  const { error } = await admin
    .from("cotas_definitivas")
    .update({ robo_boleto_login: login, updated_at: new Date().toISOString() })
    .eq("id", cotaId)
    .eq("empresa_id", empresaAtiva.id);
  if (error) throw new Error(error.message);

  if (cota.venda_id) {
    const { data: venda } = await admin.from("vendas").select("cliente_id").eq("id", cota.venda_id).eq("empresa_id", empresaAtiva.id).maybeSingle();
    if (venda?.cliente_id) {
      const { error: clienteError } = await admin.from("clientes").update({ retirar_boleto_automatico: retirar, updated_at: new Date().toISOString() }).eq("id", venda.cliente_id).eq("empresa_id", empresaAtiva.id);
      if (clienteError) throw new Error(clienteError.message);
    }
  }

  revalidatePath("/erp/vendas");
  revalidatePath("/admin/vendas");
  return { ok: true };
}

export async function anexarBoletoStorageAction(formData: FormData) {
  const { empresaAtiva } = await requireVendaWrite();
  if (!empresaAtiva) throw new Error("Tenant não identificado.");
  const cotaId = val(formData, "cota_id");
  const vendaId = val(formData, "venda_id");
  const competencia = val(formData, "competencia");
  const arquivo = formData.get("arquivo");
  if (!cotaId || !vendaId || !/^\d{4}-\d{2}$/.test(competencia)) throw new Error("Cota, venda e competência são obrigatórios.");
  if (!(arquivo instanceof File) || arquivo.size === 0) throw new Error("Selecione um PDF de boleto.");
  if (arquivo.size > 10 * 1024 * 1024 || arquivo.type !== "application/pdf") throw new Error("O boleto deve ser um PDF de até 10 MB.");

  const admin = createAdminClient();
  const { data: cota } = await admin.from("cotas_definitivas").select("id,numero_grupo,numero_cota").eq("id", cotaId).eq("venda_id", vendaId).eq("empresa_id", empresaAtiva.id).maybeSingle();
  if (!cota) throw new Error("Cota não encontrada na empresa ativa.");
  const bytes = Buffer.from(await arquivo.arrayBuffer());
  if (bytes.subarray(0, 5).toString() !== "%PDF-") throw new Error("O arquivo selecionado não é um PDF válido.");
  const hash = createHash("sha256").update(bytes).digest("hex");
  const path = `boletos/${empresaAtiva.id}/${competencia}/${cotaId}/${hash}.pdf`;
  const bucket = admin.storage.from("boletos-cotas");
  const { error: uploadError } = await bucket.upload(path, bytes, { contentType: "application/pdf", upsert: true });
  if (uploadError) throw new Error(`Falha no upload: ${uploadError.message}`);
  const arquivoUrl = bucket.getPublicUrl(path).data.publicUrl;
  const competenciaBr = `${competencia.slice(5)}/${competencia.slice(0, 4)}`;
  const { error: historicoError } = await admin.from("cotas_boletos").upsert({ empresa_id: empresaAtiva.id, venda_id: vendaId, cota_definitiva_id: cotaId, numero_grupo: cota.numero_grupo, numero_cota: cota.numero_cota, competencia: competenciaBr, arquivo_storage_path: path, arquivo_url: arquivoUrl, origem: "UPLOAD_MANUAL", status: "BAIXADO", updated_at: new Date().toISOString() }, { onConflict: "empresa_id,numero_grupo,numero_cota,competencia" });
  if (historicoError) throw new Error(`Falha ao registrar boleto: ${historicoError.message}`);
  const { data: envio } = await admin.from("vendas_boletos_envios").select("id").eq("empresa_id", empresaAtiva.id).eq("venda_id", vendaId).eq("cota_id", cotaId).eq("competencia", competencia).maybeSingle();
  const agora = new Date().toISOString();
  const controle = { arquivo_storage_path: path, arquivo_url: arquivoUrl, origem: "UPLOAD_MANUAL", status_boleto: "baixado", baixado_em: agora, updated_at: agora, numero_grupo: cota.numero_grupo, numero_cota: cota.numero_cota };
  let envioId = envio?.id || null;
  let envioError;
  if (envioId) {
    ({ error: envioError } = await admin.from("vendas_boletos_envios").update(controle).eq("id", envioId));
  } else {
    const { data: novoEnvio, error } = await admin.from("vendas_boletos_envios").insert({ ...controle, empresa_id: empresaAtiva.id, venda_id: vendaId, cota_id: cotaId, competencia }).select("id").single();
    envioId = novoEnvio?.id || null;
    envioError = error;
  }
  if (envioError) throw new Error(`Falha ao sincronizar controle: ${envioError.message}`);
  revalidatePath("/erp/vendas");
  revalidatePath("/admin/vendas");
  return { ok: true, id: envioId, arquivoUrl, arquivoStoragePath: path };
}

export async function registrarContemplacaoAction(formData: FormData) {
  const { empresaAtiva } = await requireVendaWrite();
  if (!empresaAtiva) throw new Error("Tenant não identificado.");

  const cotaId = val(formData, "cota_id");
  const tipoContemplacao = val(formData, "tipo_contemplacao") || "SORTEIO";
  const dataContemplacao = val(formData, "data_contemplacao") || new Date().toISOString().slice(0, 10);
  const antecipar = formData.get("antecipar_comissoes") === "true";
  const competencia = val(formData, "competencia_antecipada") || dataContemplacao.slice(0, 7);
  const observacao = val(formData, "observacao") || null;

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("rpc_registrar_contemplacao_comissoes", {
    p_empresa_id: empresaAtiva.id,
    p_cota_id: cotaId,
    p_tipo_contemplacao: tipoContemplacao,
    p_data_contemplacao: dataContemplacao,
    p_antecipar_comissoes: antecipar,
    p_competencia_antecipada: competencia,
    p_observacao: observacao,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/erp/vendas");
  revalidatePath("/erp/minhas-comissoes");
  revalidatePath("/erp/comissoes");
  return { ok: true, data };
}


export async function registrarStatusBoletoAction(formData: FormData) {
  const { empresaAtiva, usuario } = await requireVendaWrite();
  if (!empresaAtiva) throw new Error("Tenant não identificado.");

  const vendaId = val(formData, "venda_id");
  const cotaId = val(formData, "cota_id") || null;
  const competencia = val(formData, "competencia");
  const acao = val(formData, "acao"); // 'BAIXAR', 'ENVIAR', 'DESFAZER'
  const canal = val(formData, "canal") || "whatsapp";
  const observacao = val(formData, "observacao") || null;

  if (!vendaId || !competencia) {
    throw new Error("Venda e competência são obrigatórios para registrar o boleto.");
  }

  const admin = createAdminClient();
  const agora = new Date().toISOString();
  const usuarioNome = usuario?.nome || usuario?.email || "Consultor";

  let query = admin
    .from("vendas_boletos_envios")
    .select("id, status_boleto, baixado_em, enviado_em, baixado_por_id, baixado_por_nome")
    .eq("empresa_id", empresaAtiva.id)
    .eq("venda_id", vendaId)
    .eq("competencia", competencia);

  if (cotaId) {
    query = query.eq("cota_id", cotaId);
  } else {
    query = query.is("cota_id", null);
  }

  const { data: existente } = await query.maybeSingle();

  if (acao === "DESFAZER") {
    if (existente?.id) {
      await admin.from("vendas_boletos_envios").delete().eq("id", existente.id);
    }
  } else if (acao === "BAIXAR") {
    if (existente?.id) {
      await admin
        .from("vendas_boletos_envios")
        .update({
          status_boleto: existente.enviado_em ? "enviado" : "baixado",
          baixado_em: existente.baixado_em || agora,
          baixado_por_id: usuario?.id || null,
          baixado_por_nome: usuarioNome,
          updated_at: agora,
        })
        .eq("id", existente.id);
    } else {
      await admin.from("vendas_boletos_envios").insert({
        empresa_id: empresaAtiva.id,
        venda_id: vendaId,
        cota_id: cotaId,
        competencia,
        status_boleto: "baixado",
        baixado_em: agora,
        baixado_por_id: usuario?.id || null,
        baixado_por_nome: usuarioNome,
        canal,
        observacao,
      });
    }
  } else if (acao === "ENVIAR") {
    if (existente?.id) {
      await admin
        .from("vendas_boletos_envios")
        .update({
          status_boleto: "enviado",
          baixado_em: existente.baixado_em || agora,
          baixado_por_id: existente.baixado_por_id || usuario?.id || null,
          baixado_por_nome: existente.baixado_por_nome || usuarioNome,
          enviado_em: agora,
          enviado_por_id: usuario?.id || null,
          enviado_por_nome: usuarioNome,
          canal,
          observacao: observacao || null,
          updated_at: agora,
        })
        .eq("id", existente.id);
    } else {
      await admin.from("vendas_boletos_envios").insert({
        empresa_id: empresaAtiva.id,
        venda_id: vendaId,
        cota_id: cotaId,
        competencia,
        status_boleto: "enviado",
        baixado_em: agora,
        baixado_por_id: usuario?.id || null,
        baixado_por_nome: usuarioNome,
        enviado_em: agora,
        enviado_por_id: usuario?.id || null,
        enviado_por_nome: usuarioNome,
        canal,
        observacao,
      });
    }
  }

  // Sincroniza status em cotas_boletos se existir
  if (acao === "ENVIAR") {
    await admin
      .from("cotas_boletos")
      .update({
        status: "ENVIADO_WHATSAPP",
        enviado_em: agora,
        enviado_por_id: usuario?.id || null,
        enviado_por_nome: usuarioNome,
        updated_at: agora,
      })
      .eq("empresa_id", empresaAtiva.id)
      .eq("venda_id", vendaId);
  }

  revalidatePath("/erp/vendas");
  revalidatePath("/admin/vendas");
  return { ok: true };
}

function NULLIF_OR_VAL(v: string) {
  return v.trim().length > 0 ? v.trim() : null;
}
