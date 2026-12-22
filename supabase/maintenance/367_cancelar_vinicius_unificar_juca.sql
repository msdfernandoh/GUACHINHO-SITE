-- Autorizado pelo titular em 22/12/2026.
-- 1) Vinicius Politta: cancelamento pela rotina oficial (sem comissão paga ou liquidada).
-- 2) Juca Rafael Guerra (5288/1960 e 5288/1997): cadastro duplicado. As comissões da cópia (3ª e 4ª parcelas)
--    passam para o cadastro contemplado (2ª parcela), sem alterar valores, e a cópia vazia é cancelada.
do $$
declare
  emp constant uuid := '7170f38e-15dd-4b19-8588-51e9a9cf0d4c';
  juca constant uuid := 'abd7bd6f-4cfb-4934-8661-b0639cce3690';
  p record; antes jsonb; depois jsonb; n int;
begin
  if exists (select 1 from public.comissao_previsoes_franquia where cota_definitiva_id='04c662ac-239e-4911-af56-40c098b4e84e' and status not in ('prevista','elegivel'))
    or exists (select 1 from public.comissao_previsoes_participantes where cota_definitiva_id='04c662ac-239e-4911-af56-40c098b4e84e' and (valor_pago>0 or status='paga'))
    or not exists (select 1 from public.cotas_definitivas where id='04c662ac-239e-4911-af56-40c098b4e84e' and status='ativa')
  then raise exception 'Cota do Vinicius fora do estado esperado'; end if;
  perform public.rpc_cancelar_cota_com_estorno(emp,'04c662ac-239e-4911-af56-40c098b4e84e','Cancelamento informado pelo titular em 22/12/2026.',date '2026-12-22');

  select jsonb_build_object('f',(select jsonb_agg(jsonb_build_array(f.id,f.status,f.competencia,f.valor_previsto,f.valor_bruto,f.valor_imposto,f.valor_liquido,f.valor_liquidado) order by f.id) from public.comissao_previsoes_franquia f join public.vendas v on v.id=f.venda_id where v.cliente_id=juca),
    'p',(select jsonb_agg(jsonb_build_array(f.id,f.status,f.competencia,f.valor_previsto,f.valor_elegivel,f.valor_pago) order by f.id) from public.comissao_previsoes_participantes f join public.vendas v on v.id=f.venda_id where v.cliente_id=juca)) into antes;
  for p in
    select a.id copia, a.venda_id venda_copia, b.id boa, b.venda_id venda_boa
    from public.cotas_definitivas a join public.cotas_definitivas b on b.empresa_id=a.empresa_id and b.grupo_id=a.grupo_id and b.numero_cota=a.numero_cota
      and b.participante_comercial_id=a.participante_comercial_id
    join public.vendas va on va.id=a.venda_id and va.cliente_id=juca join public.vendas vb on vb.id=b.venda_id and vb.cliente_id=juca
    where a.id in ('3c1b2860-637b-4a52-ade1-48b4f468f4a1','d5533c64-308c-48dd-9d2b-82058cd244dc') and a.status='ativa'
      and b.id in ('08c7a41d-6830-4c8d-8f30-1472c80dcd41','4ea2cfbc-8e77-4aac-b0e4-3b195fef2cf7') and b.status='contemplada'
  loop
    n := coalesce(n,0)+1;
    update public.comissao_previsoes_franquia set venda_id=p.venda_boa,cota_definitiva_id=p.boa where cota_definitiva_id=p.copia;
    update public.comissao_previsoes_participantes set venda_id=p.venda_boa,cota_definitiva_id=p.boa where cota_definitiva_id=p.copia;
    update public.erp_repasse_importacao_itens set venda_id=p.venda_boa where venda_id=p.venda_copia;
    update public.cotas_definitivas set status='cancelada',motivo_cancelamento='Cadastro duplicado. Unificado na cota contemplada '||p.boa,cancelada_em=now(),updated_at=now() where id=p.copia;
    update public.vendas set status='cancelada',updated_at=now() where id=p.venda_copia;
    if exists (select 1 from public.comissao_previsoes_franquia where venda_id=p.venda_copia) or exists (select 1 from public.comissao_previsoes_participantes where venda_id=p.venda_copia)
      then raise exception 'Comissão restante na cópia'; end if;
  end loop;
  if n is distinct from 2 then raise exception 'Esperadas 2 duplicadas, encontradas %', n; end if;
  select jsonb_build_object('f',(select jsonb_agg(jsonb_build_array(f.id,f.status,f.competencia,f.valor_previsto,f.valor_bruto,f.valor_imposto,f.valor_liquido,f.valor_liquidado) order by f.id) from public.comissao_previsoes_franquia f join public.vendas v on v.id=f.venda_id where v.cliente_id=juca),
    'p',(select jsonb_agg(jsonb_build_array(f.id,f.status,f.competencia,f.valor_previsto,f.valor_elegivel,f.valor_pago) order by f.id) from public.comissao_previsoes_participantes f join public.vendas v on v.id=f.venda_id where v.cliente_id=juca)) into depois;
  if antes is distinct from depois then raise exception 'Valores de comissão mudaram: % -> %', antes, depois; end if;
  --FIM
end $$;
