create function public.grupos_resultados_autorizados_erp()
returns setof uuid
language sql stable security definer set search_path = pg_catalog
as $
  with concessoes as materialized (
    select ea.empresa_id, ea.administradora_id
    from public.empresa_administradoras ea
    where auth.uid() is not null and ea.status = 'ATIVA'
      and public.can_read_tenant_internal(ea.empresa_id)
  )
  select distinct g.id
  from public.grupos_consorcio g
  join concessoes c on c.administradora_id = g.administradora_id
  where g.origem_governanca is distinct from 'LOCAL' or g.empresa_origem_id = c.empresa_id
$;
revoke all on function public.grupos_resultados_autorizados_erp() from public, anon, authenticated, service_role;
grant execute on function public.grupos_resultados_autorizados_erp() to authenticated;
alter policy resultados_catalogo_leitura on public.grupo_assembleias_resultados
  using (grupo_id in (select public.grupos_resultados_autorizados_erp()));
