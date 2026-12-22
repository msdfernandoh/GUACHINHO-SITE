"use server";

import { notFound } from "next/navigation";
import { acessoExtrato } from "@/lib/erp/extrato-escopo";
import { participantesDoExtrato } from "@/lib/erp/extrato-cliente";
import { obterExtratoCliente } from "@/lib/erp/extrato-cliente-dados";

export async function carregarExtratoCliente(clienteId: string, historico = "todos", mesReferencia = "") {
  const { db, empresaId, participantes } = await acessoExtrato();
  const dados = await obterExtratoCliente(db, empresaId, clienteId, historico, mesReferencia, participantes);
  // Cliente de outro consultor: não revela nem o cadastro.
  if (participantes && !dados.cotas.length) notFound();
  return dados;
}

/** Todos os clientes do filtro atual, sem a paginação da tela, para o download em lote. */
export async function listarClientesParaDownload(busca: string, mes: string, somenteReajustes: boolean, consultor = "") {
  const { db, empresaId, gestao, participantes } = await acessoExtrato();
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) throw new Error("Competência inválida.");
  const clientes: { id: string; nome: string }[] = [];
  for (let pagina = 1; ; pagina++) {
    const { data, error } = await db.rpc("rpc_listar_extratos_consultor", {
      p_empresa_id: empresaId, p_participantes: participantesDoExtrato(gestao, participantes ?? [], consultor),
      p_busca: busca.trim().slice(0, 100), p_mes: somenteReajustes ? mes : null, p_pagina: pagina,
    });
    if (error) throw new Error("Não foi possível listar os clientes.");
    const lista = data as { total: number; clientes: { id: string; nome: string }[] };
    clientes.push(...lista.clientes.map(({ id, nome }) => ({ id, nome })));
    if (!lista.clientes.length || clientes.length >= lista.total) return clientes;
  }
}

export async function registrarEnvioExtrato(clienteId: string, mes: string) {
  const { db, empresaId, participantes } = await acessoExtrato();
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes) || !/^[0-9a-f-]{36}$/i.test(clienteId)) throw new Error("Cliente ou competência inválidos.");
  if (participantes) {
    const { data, error } = await db.rpc("rpc_listar_extratos_consultor", { p_empresa_id: empresaId, p_participantes: participantes });
    if (error || !(data as { ids: string[] }).ids.includes(clienteId)) throw new Error("Cliente fora da sua carteira.");
  }
  const { error } = await db.from("extratos_clientes_envios").upsert({
    empresa_id: empresaId, cliente_id: clienteId, competencia: mes + "-01",
  }, { onConflict: "empresa_id,cliente_id,competencia", ignoreDuplicates: true });
  if (error) throw new Error("Não foi possível registrar o envio.");
}

/** Dados mínimos para montar a mensagem de WhatsApp direto da lista. */
export async function resumoMensagemExtrato(clienteId: string, mes: string) {
  const d = await carregarExtratoCliente(clienteId, "todos", mes);
  return { cliente: { nome: d.cliente.nome }, historico: d.historico, telefone: d.cliente.telefone ?? null, cotas: d.cotas.map((c) => ({ atual: c.atual, valorizacao: c.valorizacao })) };
}
