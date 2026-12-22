-- Joabis (1253/0652) e Pedro Henrique Angeli (1253/0654): contemplados por lance livre em 12/11/2026, lance não pago.
-- Mesmo efeito de rpc_registrar_recusa_contemplacao, que exige sessão de usuário. Reversível em Assembleias > Desfazer recusa.
do $$
declare c record; n int := 0;
begin
  for c in select d.* from public.cotas_definitivas d
    where d.id in ('74603d5b-546a-4586-9912-fc20379f4515','a331a105-287d-433a-857c-267ab1a569bd')
      and d.numero_grupo='1253' and d.numero_cota in ('0652','0654')
      and d.contemplada and d.status='contemplada' and d.data_contemplacao='2026-11-12' and d.tipo_contemplacao='LANCE'
      and not exists (select 1 from public.cota_contemplacoes e where e.cota_definitiva_id=d.id)
    for update
  loop
    insert into public.cota_contemplacao_recusas(empresa_id,grupo_id,numero_cota,assembleia_data,modalidade,cota_definitiva_id,snapshot_cota)
    values (c.empresa_id,c.grupo_id,regexp_replace(c.numero_cota,'^0+(?=\d)',''),c.data_contemplacao,'LANCE_LIVRE',c.id,
      jsonb_build_object('status',c.status,'data_contemplacao',c.data_contemplacao,'valor_credito_contemplacao',c.valor_credito_contemplacao,
        'tipo_contemplacao',c.tipo_contemplacao,'observacao_contemplacao',c.observacao_contemplacao));
    update public.cotas_definitivas set contemplada=false,status='ativa',data_contemplacao=null,valor_credito_contemplacao=null,
      tipo_contemplacao=null,observacao_contemplacao='Contemplação por lance recusada em 12/11/2026',
      contemplacao_atualizada_em=now(),updated_at=now() where id=c.id;
    n := n + 1;
  end loop;
  if n<>2 then raise exception 'Esperadas 2 cotas, encontradas %. Nada foi alterado.', n; end if;
end $$;
