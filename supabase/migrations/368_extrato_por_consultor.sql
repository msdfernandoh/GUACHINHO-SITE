-- Extrato de Clientes por consultor. p_participantes nulo lista a carteira completa (gestão);
-- lista vazia não devolve ninguém. Consultor efetivo: cota, venda e cadastro do cliente, nesta ordem.
-- O parâmetro é obrigatório para não conflitar com rpc_listar_extratos_clientes durante a publicação.
create or replace function public.rpc_listar_extratos_consultor(p_empresa_id uuid,p_participantes uuid[],p_busca text default '',p_mes text default null,p_pagina int default 1)
returns jsonb language sql stable security invoker set search_path=public as $$
 with carteira as (
 select cl.id,cl.nome, count(*) quantidade,
 string_agg(distinct c.numero_grupo||' / '||c.numero_cota,', ') cotas,
 bool_or(exists(select 1 from jsonb_array_elements(
 case when jsonb_typeof(c.snapshot_cota#>'{historico_reajustes_newcon,registros}')='array'
 then c.snapshot_cota#>'{historico_reajustes_newcon,registros}' else '[]'::jsonb end) r
 where r->>'tipo'='X' and left(r->>'data_iso',7)=p_mes
 and r->>'data_iso'>=coalesce(c.data_adesao_newcon,v.data_venda::date)::text)) reajustou
 from public.clientes cl join public.vendas v on v.cliente_id=cl.id and v.empresa_id=cl.empresa_id
 join public.cotas_definitivas c on c.venda_id=v.id and c.empresa_id=v.empresa_id
 where cl.empresa_id=p_empresa_id and can_read_tenant_internal(p_empresa_id)
 and c.status='ativa' and not coalesce(c.contemplada,false) and v.status<>'cancelada'
 and (p_participantes is null or coalesce(c.participante_comercial_id,v.participante_comercial_id,cl.participante_comercial_id)=any(p_participantes))
 and not exists(select 1 from public.cotas_definitivas d join public.vendas dv on dv.id=d.venda_id
 where d.empresa_id=c.empresa_id and dv.cliente_id=cl.id and dv.status<>'cancelada'
 and d.grupo_id=c.grupo_id and d.numero_cota=c.numero_cota and d.status='contemplada')
 group by cl.id,cl.nome
 ), filtrados as (
 select * from carteira where (coalesce(p_busca,'')='' or nome ilike '%'||p_busca||'%' or cotas ilike '%'||p_busca||'%')
 and (p_mes is null or reajustou)
 ), pagina as (select * from filtrados order by nome,id limit 25 offset (greatest(1,least(coalesce(p_pagina,1),100000))-1)*25)
 select jsonb_build_object('total',(select count(*) from filtrados),'ids',coalesce((select jsonb_agg(id) from filtrados),'[]'::jsonb),'clientes',coalesce((select jsonb_agg(to_jsonb(pagina)) from pagina),'[]'::jsonb))
$$;
revoke all on function public.rpc_listar_extratos_consultor(uuid,uuid[],text,text,int) from public,anon;
grant execute on function public.rpc_listar_extratos_consultor(uuid,uuid[],text,text,int) to authenticated;

-- Consultores com cliente no extrato, para o filtro da gestão.
create or replace function public.rpc_consultores_extratos(p_empresa_id uuid)
returns table(id uuid,clientes bigint) language sql stable security invoker set search_path=public as $$
 select coalesce(c.participante_comercial_id,v.participante_comercial_id,cl.participante_comercial_id),count(distinct cl.id)
 from public.clientes cl join public.vendas v on v.cliente_id=cl.id and v.empresa_id=cl.empresa_id
 join public.cotas_definitivas c on c.venda_id=v.id and c.empresa_id=v.empresa_id
 where cl.empresa_id=p_empresa_id and can_read_tenant_internal(p_empresa_id)
 and c.status='ativa' and not coalesce(c.contemplada,false) and v.status<>'cancelada'
 and coalesce(c.participante_comercial_id,v.participante_comercial_id,cl.participante_comercial_id) is not null
 group by 1
$$;
revoke all on function public.rpc_consultores_extratos(uuid) from public,anon;
grant execute on function public.rpc_consultores_extratos(uuid) to authenticated;
notify pgrst,'reload schema';
