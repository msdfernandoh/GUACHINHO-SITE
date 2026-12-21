"use server";

import { createClient } from "@/lib/supabase/server";
import { requireErpRouteAccess } from "@/lib/erp/erp-acesso-server";
import { obterExtratoCliente } from "@/lib/erp/extrato-cliente-dados";

export async function carregarExtratoCliente(clienteId: string, historico = "todos", mesReferencia = "") {
  const { empresaAtiva } = await requireErpRouteAccess("extrato-clientes");
  return obterExtratoCliente(await createClient(), empresaAtiva.id, clienteId, historico, mesReferencia);
}

/** Todos os clientes do filtro atual, sem a paginação da tela, para o download em lote. */
export async function listarClientesParaDownload(busca: string, mes: string, somenteReajustes: boolean) {
  const { empresaAtiva } = await requireErpRouteAccess("extrato-clientes");
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) throw new Error("Competência inválida.");
  const db = await createClient();
  const clientes: { id: string; nome: string }[] = [];
  for (let pagina = 1; ; pagina++) {
    const { data, error } = await db.rpc("rpc_listar_extratos_clientes", {
      p_empresa_id: empresaAtiva.id, p_busca: busca.trim().slice(0, 100), p_mes: somenteReajustes ? mes : null, p_pagina: pagina,
    });
    if (error) throw new Error("Não foi possível listar os clientes.");
    const lista = data as { total: number; clientes: { id: string; nome: string }[] };
    clientes.push(...lista.clientes.map(({ id, nome }) => ({ id, nome })));
    if (!lista.clientes.length || clientes.length >= lista.total) return clientes;
  }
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
  const d = await carregarExtratoCliente(clienteId, "todos", mes);
  return { cliente: { nome: d.cliente.nome }, historico: d.historico, telefone: d.cliente.telefone ?? null, cotas: d.cotas.map((c) => ({ atual: c.atual, valorizacao: c.valorizacao })) };
}
