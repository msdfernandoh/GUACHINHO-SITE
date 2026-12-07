import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { carregarResultados } from "@/lib/erp/assembleias-resumo";
import { obterHojeCuiaba } from "@/lib/erp/conta-corrente-periodos";

export async function registrarStatusOperacionalCota({
  empresaId, usuarioId, cotaId, status, tela, statusAnterior,
}: {
  empresaId: string;
  usuarioId: string | null;
  cotaId: string;
  status: "contemplada" | "cancelada";
  tela: string;
  statusAnterior?: string;
}) {
  const adminSupabase = createAdminClient();
  const { data: cota, error: cotaError } = await adminSupabase
    .from("cotas_definitivas")
    .select("id, empresa_id, status, contemplada, grupo_id, numero_cota, snapshot_cota, valor_credito, credito_atual_newcon")
    .eq("id", cotaId)
    .eq("empresa_id", empresaId)
    .maybeSingle();

  if (cotaError) throw new Error(cotaError.message);
  if (!cota) throw new Error("Cota não encontrada para a empresa ativa.");

  const novoStatus = status === "contemplada" ? "contemplada" : "cancelada";
  let campos: {
    status: typeof novoStatus;
    contemplada: boolean;
    data_contemplacao?: string;
    tipo_contemplacao?: string;
    valor_credito_contemplacao?: number;
  } = { status: novoStatus, contemplada: status === "contemplada" };
  if (status === "contemplada" && !cota.contemplada) {
    const numero = /^(\d+)(?:-(\d+))?$/.exec(cota.numero_cota ?? "");
    const snapshot = cota.snapshot_cota as Record<string, unknown> | null;
    const versao = String(snapshot?.versao ?? numero?.[2] ?? "");
    const credito = Number(cota.credito_atual_newcon) || Number(cota.valor_credito);
    const hoje = obterHojeCuiaba();
    const resultado = numero && /^\d+$/.test(versao) && cota.grupo_id && credito > 0
      ? (await carregarResultados(adminSupabase, [cota.grupo_id], undefined, { fimInclusivo: hoje }))
        .flatMap(assembleia => assembleia.cotas
          .filter(item => {
            const chave = /^(\d+)-(\d+)$/.exec(item.cota);
            return chave && Number(chave[1]) === Number(numero[1]) && Number(chave[2]) === Number(versao) && item.situacao_cota === "ATIVA";
          })
          .map(item => ({ data_contemplacao: assembleia.assembleia_data, modalidade: item.modalidade })))
      : [];
    if (resultado.length !== 1) {
      throw new Error("Esta ficha não tem uma contemplação confirmada com data e versão únicas. Confira a ficha sincronizada ou registre os dados em Vendas & Cotas.");
    }
    const { data_contemplacao, modalidade } = resultado[0];
    const tipo_contemplacao = modalidade === "SORTEIO" || modalidade === "LANCE_LIVRE" || modalidade === "LANCE_FIXO"
      ? modalidade : modalidade.startsWith("LANCE") ? "LANCE" : "OUTRO";
    campos = { ...campos, data_contemplacao, tipo_contemplacao, valor_credito_contemplacao: credito };
  }
  let atualizacao = adminSupabase
    .from("cotas_definitivas")
    .update(campos)
    .eq("id", cotaId)
    .eq("empresa_id", empresaId);
  atualizacao = atualizacao.eq("status", statusAnterior ?? cota.status);
  const { data: cotaAtualizada, error: updateCotaError } = await atualizacao
    .select("id,status,contemplada")
    .maybeSingle();

  if (updateCotaError) throw new Error(updateCotaError.message);
  if (!cotaAtualizada || cotaAtualizada.status !== novoStatus) {
    throw new Error("O status da cota não foi confirmado após a atualização.");
  }

  const { data: estrategia, error: estrategiaError } = await adminSupabase
    .from("cota_estrategias_lance")
    .select("id, ativa")
    .eq("cota_definitiva_id", cotaId)
    .eq("empresa_id", empresaId)
    .maybeSingle();

  if (estrategiaError) throw new Error(estrategiaError.message);

  if (estrategia) {
    const { error: estrategiaUpdateError } = await adminSupabase
      .from("cota_estrategias_lance")
      .update({ ativa: false })
      .eq("id", estrategia.id)
      .eq("empresa_id", empresaId);

    if (estrategiaUpdateError) throw new Error(estrategiaUpdateError.message);

    const { error: historicoError } = await adminSupabase.from("cota_estrategias_lance_historico").insert({
      empresa_id: empresaId,
      estrategia_id: estrategia.id,
      cota_definitiva_id: cotaId,
      estado_anterior: { ativa: estrategia.ativa },
      estado_novo: { ativa: false, status_cota: novoStatus },
      motivo: `Cota marcada como ${status} na tela de ${tela}`,
      usuario_id: usuarioId,
    });

    if (historicoError) throw new Error(historicoError.message);
  }
}
