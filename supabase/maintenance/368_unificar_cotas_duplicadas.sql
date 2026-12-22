-- Autorizado pelo titular em 22/12/2026. Seis cotas cadastradas em dobro pela importação do repasse.
-- Fica o cadastro com contrato Newcon. Comissões, origem do repasse e boletos da cópia passam para ele sem mudar valores.
-- A cópia é cancelada, não apagada, e mantém seu histórico de lances. O cadastro que fica já tem estratégia e lances próprios.
do $$
declare
  boas constant uuid[] := array['da1262cf-3e3b-407d-9f5c-1abb1e1a4bbf','ace1891b-7899-443e-b1d1-e6b85fddcb0d','2508fe62-7117-4c3b-ba94-bf90edd1ecf6','17c49ffc-cab5-4f3c-862d-d2989114e3b7','2a1f46c8-00f5-4b52-aef1-56a47b89e3c2','f2964dbc-871f-40e7-8397-2c46148ae4aa'];
  copias constant uuid[] := array['6fe3f5f6-bd77-49d8-bbd6-1c827c4d71b9','fa563d75-e234-493e-8af0-80fa29f156c6','246bb45d-3dde-4765-ab6e-16dd6bf1421b','e5349a5c-6a83-4ca6-a6f1-cf3fb935d26a','dc6d6b92-e1cd-462a-8e22-7ece56ef193c','50b4690a-b9ab-4092-b5c0-a7647ff5a10e'];
  p record; af jsonb; ap jsonb; ab bigint; df jsonb; dp jsonb; db bigint; n int := 0;
begin
  select jsonb_agg(jsonb_build_array(id,status,competencia,valor_previsto,valor_bruto,valor_imposto,valor_liquido,valor_liquidado) order by id) into af from public.comissao_previsoes_franquia where cota_definitiva_id=any(boas||copias);
  select jsonb_agg(jsonb_build_array(id,status,competencia,valor_previsto,valor_elegivel,valor_pago) order by id) into ap from public.comissao_previsoes_participantes where cota_definitiva_id=any(boas||copias);
  select count(*) into ab from public.cotas_boletos where cota_definitiva_id=any(boas||copias);
  for p in
    select a.id copia, a.venda_id venda_copia, b.id boa, b.venda_id venda_boa
    from unnest(boas,copias) x(boa,copia)
    join public.cotas_definitivas a on a.id=x.copia and a.status='ativa' and a.snapshot_cota->>'contrato_newcon' is null
    join public.cotas_definitivas b on b.id=x.boa and b.status='ativa' and b.snapshot_cota->>'contrato_newcon' is not null
      and b.empresa_id=a.empresa_id and b.grupo_id=a.grupo_id and b.numero_cota=a.numero_cota and b.participante_comercial_id=a.participante_comercial_id
    join public.vendas va on va.id=a.venda_id join public.vendas vb on vb.id=b.venda_id and vb.cliente_id=va.cliente_id
    where (select count(*) from public.cotas_definitivas c where c.venda_id=a.venda_id)=1
  loop
    n := n+1;
    update public.comissao_previsoes_franquia set venda_id=p.venda_boa,cota_definitiva_id=p.boa where cota_definitiva_id=p.copia;
    update public.comissao_previsoes_participantes set venda_id=p.venda_boa,cota_definitiva_id=p.boa where cota_definitiva_id=p.copia;
    update public.erp_repasse_importacao_itens set venda_id=p.venda_boa where venda_id=p.venda_copia;
    update public.cotas_boletos set venda_id=p.venda_boa,cota_definitiva_id=p.boa where cota_definitiva_id=p.copia;
    update public.cota_estrategias_lance set ativa=false where cota_definitiva_id=p.copia;
    update public.cotas_definitivas set status='cancelada',motivo_cancelamento='Cadastro duplicado. Unificado na cota '||p.boa,cancelada_em=now(),updated_at=now() where id=p.copia;
    update public.vendas set status='cancelada',updated_at=now() where id=p.venda_copia;
    if exists (select 1 from public.comissao_previsoes_franquia where venda_id=p.venda_copia) or exists (select 1 from public.comissao_previsoes_participantes where venda_id=p.venda_copia)
      then raise exception 'Comissão restante na cópia %', p.copia; end if;
  end loop;
  if n<>6 then raise exception 'Esperados 6 pares, encontrados %', n; end if;
  select jsonb_agg(jsonb_build_array(id,status,competencia,valor_previsto,valor_bruto,valor_imposto,valor_liquido,valor_liquidado) order by id) into df from public.comissao_previsoes_franquia where cota_definitiva_id=any(boas);
  select jsonb_agg(jsonb_build_array(id,status,competencia,valor_previsto,valor_elegivel,valor_pago) order by id) into dp from public.comissao_previsoes_participantes where cota_definitiva_id=any(boas);
  select count(*) into db from public.cotas_boletos where cota_definitiva_id=any(boas);
  if af is distinct from df or ap is distinct from dp or ab<>db then raise exception 'Comissões ou boletos mudaram'; end if;
  --FIM
end $$;
