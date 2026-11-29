"use server";

import { createClient } from "@/lib/supabase/server";
import { requireErpRouteAccess } from "@/lib/erp/erp-acesso-server";
import { obterExtratoCliente } from "@/lib/erp/extrato-cliente-dados";

export async function carregarExtratoCliente(clienteId: string, historico = "12", mesReferencia = "") {
  const { empresaAtiva } = await requireErpRouteAccess("extrato-clientes");
  return obterExtratoCliente(await createClient(), empresaAtiva.id, clienteId, historico, mesReferencia);
}

export async function registrarEnvioExtrato(clienteId: string, mes: string) {
  const { empresaAtiva } = await requireErpRouteAccess("extrato-clientes");
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes) || !/^[0-9a-f-]{36}$/i.test(clienteId)) throw new Error("Cliente ou competência inválidos.");
  const db = await createClient();
  const { error } = await db.from("extratos_clientes_envios").upsert({
    empresa_id: empresaAtiva.id, cliente_id: clienteId, competencia: mes + "-01",
  }, { onConflict: "empresa_id,cliente_id,competencia", ignoreDuplicates: true });
  if (error) throw new Error("Não foi possível registrar o envio.");
}

/** Dados mínimos para montar a mensagem de WhatsApp direto da lista. */
export async function resumoMensagemExtrato(clienteId: string, mes: string) {
  const d = await carregarExtratoCliente(clienteId, "12", mes);
  return { cliente: { nome: d.cliente.nome }, historico: d.historico, telefone: d.cliente.telefone ?? null, cotas: d.cotas.map((c) => ({ atual: c.atual, valorizacao: c.valorizacao })) };
}
