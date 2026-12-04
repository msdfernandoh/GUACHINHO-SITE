create or replace function public.rpc_master_transferir_consultor_venda(
  p_empresa_id uuid, p_venda_id uuid, p_consultor_anterior uuid, p_consultor_id uuid, p_perfil_id uuid
) returns integer
language plpgsql security invoker set search_path = pg_catalog
as $
declare
  venda public.vendas%rowtype;
  transferidas integer;
begin
  select * into venda from public.vendas
  where id = p_venda_id and empresa_id = p_empresa_id for update;
  if not found then raise exception 'Venda não encontrada na empresa ativa.'; end if;
  if venda.status = 'cancelada' then raise exception 'A venda está cancelada.'; end if;
  if venda.participante_comercial_id is distinct from p_consultor_anterior then
    raise exception 'O consultor mudou. Atualize a tela e tente novamente.';
  end if;
  if p_consultor_id is null or p_consultor_id = venda.participante_secundario_id or not exists (
    select 1 from public.participantes_comerciais
    where id = p_consultor_id and empresa_id = p_empresa_id and status = 'ATIVO'
  ) then raise exception 'Selecione um consultor ativo da empresa, distinto do secundário.'; end if;
  if p_perfil_id is not null and not exists (
    select 1 from public.participante_comissao_perfis
    where empresa_id = p_empresa_id and participante_id = p_consultor_id and perfil_id = p_perfil_id and ativo
  ) then raise exception 'Selecione um modelo de comissão vinculado ao consultor.'; end if;

  update public.cotas_definitivas set participante_comercial_id = p_consultor_id, updated_at = now()
  where empresa_id = p_empresa_id and venda_id = p_venda_id and status <> 'cancelada';

  update public.comissao_previsoes_participantes p
  set participante_comercial_id = p_consultor_id, updated_at = now()
  where p.empresa_id = p_empresa_id and p.venda_id = p_venda_id
    and p.participante_comercial_id is distinct from p_consultor_id
    and (p.papel_tipo = 'PRINCIPAL' or (
      p.papel_tipo in ('CONSULTOR', 'PRINCIPAL') or p.papel_tipo is null
    ) and p.participante_comercial_id = p_consultor_anterior)
    and p.status in ('prevista', 'elegivel', 'parcialmente_elegivel', 'suspensa')
    and coalesce(p.valor_pago, 0) = 0
    and not coalesce(p.conferido_por_participante, false) and p.conferido_em is null
    and not exists (select 1 from public.financeiro_pagamento_itens i where i.previsao_participante_id = p.id);
  get diagnostics transferidas = row_count;

  update public.vendas set participante_comercial_id = p_consultor_id, perfil_principal_id = p_perfil_id,
    snapshot_venda = jsonb_set(
      coalesce(venda.snapshot_venda, '{}'::jsonb) || jsonb_build_object('participante_comercial_id', p_consultor_id, 'perfil_principal_id', p_perfil_id),
      '{dados_simulacao}', coalesce(venda.snapshot_venda->'dados_simulacao', '{}'::jsonb) || jsonb_build_object('perfil_principal_id', p_perfil_id), true),
    updated_at = now()
  where id = p_venda_id and empresa_id = p_empresa_id;

  return transferidas;
end;
$;

revoke all on function public.rpc_master_transferir_consultor_venda(uuid,uuid,uuid,uuid,uuid) from public, anon, authenticated;
grant execute on function public.rpc_master_transferir_consultor_venda(uuid,uuid,uuid,uuid,uuid) to service_role;
