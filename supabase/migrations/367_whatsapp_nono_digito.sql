-- A Meta identifica parte dos celulares brasileiros sem o nono dígito (55 + DDD + 8 dígitos).
-- O envio usa 13 dígitos e a resposta chega com 12: a régua não reconhecia a resposta nem o pedido SAIR.
-- Forma única: celular brasileiro sempre com o nono dígito. Fixos (iniciados por 2 a 5) e outros países não mudam.
begin;
create or replace function public.whatsapp_numero_canonico(p_numero text)
returns text language sql immutable security invoker set search_path=pg_catalog as $$
  select case when p_numero ~ '^55[1-9][0-9][6-9][0-9]{7}$'
    then left(p_numero,4)||'9'||right(p_numero,8) else p_numero end;
$$;

create or replace function public.whatsapp_regua_numero(p_valor text)
returns text language sql immutable security invoker set search_path=pg_catalog as $$
  select public.whatsapp_numero_canonico(
    case when length(n) in (10,11) and trim(p_valor) not like '+%' then '55'||n else n end)
  from (select regexp_replace(coalesce(p_valor,''),'[^0-9]','','g') n) v;
$$;

create or replace function public.whatsapp_normalizar_numero()
returns trigger language plpgsql security invoker set search_path=pg_catalog as $$
begin
  new.numero := public.whatsapp_numero_canonico(new.numero);
  return new;
end; $$;
create or replace function public.whatsapp_normalizar_contato()
returns trigger language plpgsql security invoker set search_path=pg_catalog as $$
begin
  new.contato_numero := public.whatsapp_numero_canonico(new.contato_numero);
  return new;
end; $$;

create trigger whatsapp_mensagens_numero before insert or update of contato_numero on public.whatsapp_mensagens
  for each row execute function public.whatsapp_normalizar_contato();
create trigger whatsapp_descadastros_numero before insert or update of numero on public.whatsapp_descadastros
  for each row execute function public.whatsapp_normalizar_numero();
create trigger whatsapp_autorizacoes_numero before insert or update of numero on public.whatsapp_autorizacoes_regua
  for each row execute function public.whatsapp_normalizar_numero();

-- Mensagens existentes ficam preservadas; só a grafia do número é unificada.
update public.whatsapp_mensagens set contato_numero=contato_numero
where contato_numero is distinct from public.whatsapp_numero_canonico(contato_numero);

-- Conversas são um índice das mensagens: reúne as duas grafias do mesmo celular.
insert into public.whatsapp_conversas(empresa_id,instancia_id,numero,nome,ultima_recebida_em,ultima_mensagem_em)
select empresa_id,instancia_id,public.whatsapp_numero_canonico(numero),max(nome),max(ultima_recebida_em),max(ultima_mensagem_em)
from public.whatsapp_conversas where numero is distinct from public.whatsapp_numero_canonico(numero) group by 1,2,3
on conflict(empresa_id,instancia_id,numero) do update set
  nome=coalesce(public.whatsapp_conversas.nome,excluded.nome),
  ultima_recebida_em=greatest(public.whatsapp_conversas.ultima_recebida_em,excluded.ultima_recebida_em),
  ultima_mensagem_em=greatest(public.whatsapp_conversas.ultima_mensagem_em,excluded.ultima_mensagem_em);
delete from public.whatsapp_conversas where numero is distinct from public.whatsapp_numero_canonico(numero);

revoke all on function public.whatsapp_numero_canonico(text),public.whatsapp_normalizar_numero(),public.whatsapp_normalizar_contato() from public,anon,authenticated;
grant execute on function public.whatsapp_numero_canonico(text),public.whatsapp_normalizar_numero(),public.whatsapp_normalizar_contato() to service_role;
commit;
notify pgrst,'reload schema';
