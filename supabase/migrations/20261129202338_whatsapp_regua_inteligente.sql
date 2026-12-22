begin;

-- PostgreSQL limita a 255 o limite numérico de um quantificador de regex.
-- Valida o tamanho separadamente para preservar o contrato de 512 caracteres.
alter table public.whatsapp_templates
  drop constraint if exists whatsapp_templates_nome_check,
  add constraint whatsapp_templates_nome_check
  check (char_length(nome) between 1 and 512 and nome ~ '^[a-z0-9_]+$');

alter table public.whatsapp_reguas_comerciais
  alter column etapa_crm_id drop not null,
  add column publico text not null default 'leads' check (publico in ('leads','contatos','boletos','extratos','contemplacoes')),
  add column participante_id uuid references public.participantes_comerciais(id),
  add column dia_mensal integer not null default 1 check (dia_mensal between 1 and 28),
  add column ativa_desde timestamptz,
  add column ativada_por_id uuid references public.usuarios(id),
  add column ultimo_disparo_em timestamptz,
  add column ultima_verificacao_em timestamptz,
  add column resposta_tipo text check (resposta_tipo in ('image','video')),
  add column resposta_legenda text;

create table if not exists public.whatsapp_descadastros (
  empresa_id uuid not null references public.empresas(id),
  numero text not null,
  criado_em timestamptz not null default now(),
  primary key (empresa_id, numero)
);

create table public.whatsapp_autorizacoes_regua (
  empresa_id uuid not null references public.empresas(id),
  numero text not null check (numero ~ '^[1-9][0-9]{7,14}$'),
  finalidade text not null check (finalidade in ('comercial','servico')),
  registrado_por uuid not null references public.usuarios(id),
  registrado_em timestamptz not null default now(),
  primary key (empresa_id, numero, finalidade)
);

create table public.whatsapp_regua_destinatarios (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null,
  regua_id uuid not null,
  referencia_id uuid not null,
  chave text not null,
  numero text not null,
  etapa integer not null default 1,
  status text not null default 'pendente' check (status in ('pendente','processando','aguarda_resposta','respondido','concluido','fora_publico','falhou','incerto')),
  proximo_em timestamptz not null default now(),
  iniciado_em timestamptz,
  ultimo_envio_em timestamptz,
  mensagem_id uuid,
  motivo text,
  foreign key (empresa_id, regua_id) references public.whatsapp_reguas_comerciais(empresa_id,id),
  unique (regua_id, chave)
);
create index whatsapp_regua_destinatarios_fila
  on public.whatsapp_regua_destinatarios(regua_id,status,proximo_em);

create table public.whatsapp_regua_envios_servico (
  empresa_id uuid not null references public.empresas(id),
  publico text not null,
  chave text not null,
  mensagem_id uuid not null unique,
  primary key (empresa_id,publico,chave)
);
alter table public.whatsapp_regua_envios_servico enable row level security;
revoke all on public.whatsapp_regua_envios_servico from public,anon,authenticated;
grant all on public.whatsapp_regua_envios_servico to service_role;

alter table public.whatsapp_descadastros enable row level security;
alter table public.whatsapp_autorizacoes_regua enable row level security;
alter table public.whatsapp_regua_destinatarios enable row level security;
revoke all on public.whatsapp_descadastros, public.whatsapp_autorizacoes_regua, public.whatsapp_regua_destinatarios from public, anon, authenticated;
grant all on public.whatsapp_descadastros, public.whatsapp_autorizacoes_regua, public.whatsapp_regua_destinatarios to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('whatsapp-regua-midias','whatsapp-regua-midias',false,16000000,array['image/jpeg','image/png','video/mp4'])
on conflict (id) do nothing;

create function public.whatsapp_regua_numero(p_valor text)
returns text language sql immutable security invoker set search_path=pg_catalog as $$
  select case when length(n) in (10,11) and trim(p_valor) not like '+%' then '55'||n else n end
  from (select regexp_replace(coalesce(p_valor,''),'[^0-9]','','g') n) v;
$$;

create function public.whatsapp_regua_publico(p_empresa uuid,p_regua uuid,p_referencia uuid default null)
returns table(referencia_id uuid, chave text, numero text, nome text, cliente_id uuid, arquivo text, campos jsonb)
language sql stable security invoker set search_path=pg_catalog as $$
  with r as (
    select *, now() at time zone 'America/Cuiaba' as hora_local
    from public.whatsapp_reguas_comerciais where empresa_id=p_empresa and id=p_regua
  ), carteira as (
    select l.id, ''::text periodo, l.whatsapp telefone, l.nome, null::uuid cliente, null::text pdf, '{}'::jsonb variaveis
    from r join public.leads l on l.empresa_id=r.empresa_id
    where r.publico='leads' and (p_referencia is null or l.id=p_referencia)
      and (r.etapa_crm_id is null or l.etapa_id=r.etapa_crm_id)
      and (r.origem is null or l.origem=r.origem)
      and (r.responsavel_id is null or l.srd_responsavel_id=r.responsavel_id)
      and not coalesce(l.fechado,false) and l.fechado_at is null and l.perdido_at is null
      and coalesce(l.status::text,'') !~* 'fechado|ganho|perdido|cancelad|arquivad'
    union all
    select c.id, '', c.telefone, c.nome, null, null, '{}'
    from r join public.contatos_usuario c on c.empresa_id=r.empresa_id
    where r.publico='contatos' and (p_referencia is null or c.id=p_referencia)
      and (r.responsavel_id is null or c.usuario_id=r.responsavel_id)
      and exists (select 1 from public.empresa_usuarios eu where eu.empresa_id=r.empresa_id and eu.usuario_id=c.usuario_id and eu.ativo)
    union all
    select b.id, b.competencia, cl.telefone, cl.nome, cl.id, b.arquivo_storage_path,
      jsonb_build_object('grupo',c.numero_grupo,'cota',c.numero_cota,'competencia',b.competencia,'cota_id',c.id)
    from r join public.vendas_boletos_envios b on b.empresa_id=r.empresa_id
      join public.cotas_definitivas c on c.id=b.cota_id and c.empresa_id=b.empresa_id and c.venda_id=b.venda_id
      join public.vendas v on v.id=c.venda_id and v.empresa_id=c.empresa_id
      join public.clientes cl on cl.id=v.cliente_id and cl.empresa_id=v.empresa_id
    where r.publico='boletos' and (p_referencia is null or b.id=p_referencia)
      and b.competencia=to_char(r.hora_local,'YYYY-MM') and extract(day from r.hora_local)>=r.dia_mensal
      and v.status='confirmada' and c.status in ('ativa','contemplada') and cl.status='ativo'
      and b.status_boleto='baixado' and not cl.nao_executar_boleto_automatico
      and b.arquivo_storage_path like 'boletos/'||r.empresa_id||'/'||b.competencia||'/'||c.id||'/%'
      and (r.participante_id is null or coalesce(c.participante_comercial_id,v.participante_comercial_id,cl.participante_comercial_id)=r.participante_id)
      and not exists (
        select 1 from public.cotas_boletos cb where cb.empresa_id=r.empresa_id and cb.cota_definitiva_id=c.id
          and cb.competencia=to_char(r.hora_local,'MM/YYYY') and cb.status in ('PAGO','ENVIADO_WHATSAPP'))
    union all
    select cl.id, to_char(r.hora_local,'YYYY-MM'), cl.telefone, cl.nome, cl.id, null,
      jsonb_build_object('competencia',to_char(r.hora_local,'YYYY-MM'))
    from r join public.clientes cl on cl.empresa_id=r.empresa_id
    where r.publico='extratos' and (p_referencia is null or cl.id=p_referencia)
      and extract(day from r.hora_local)>=r.dia_mensal and cl.status='ativo'
      and exists (
        select 1 from public.vendas v join public.cotas_definitivas c on c.venda_id=v.id and c.empresa_id=v.empresa_id
        where v.empresa_id=r.empresa_id and v.cliente_id=cl.id and v.status='confirmada' and c.status='ativa' and not coalesce(c.contemplada,false)
          and not exists(select 1 from public.cotas_definitivas d join public.vendas dv on dv.id=d.venda_id
          where d.empresa_id=c.empresa_id and dv.cliente_id=cl.id and dv.status<>'cancelada'
          and d.grupo_id=c.grupo_id and d.numero_cota=c.numero_cota and d.status='contemplada')
          and (r.participante_id is null or coalesce(c.participante_comercial_id,v.participante_comercial_id,cl.participante_comercial_id)=r.participante_id))
      and not exists (
        select 1 from public.extratos_clientes_envios e where e.empresa_id=r.empresa_id and e.cliente_id=cl.id
          and e.competencia=date_trunc('month',r.hora_local)::date)
    union all
    select c.id, c.data_contemplacao::text, cl.telefone, cl.nome, cl.id, null,
      jsonb_build_object('grupo',c.numero_grupo,'cota',c.numero_cota,'data',c.data_contemplacao,
        'credito',c.valor_credito_contemplacao,'modalidade',c.tipo_contemplacao)
    from r join public.cotas_definitivas c on c.empresa_id=r.empresa_id
      join public.vendas v on v.id=c.venda_id and v.empresa_id=c.empresa_id
      join public.clientes cl on cl.id=v.cliente_id and cl.empresa_id=v.empresa_id
    where r.publico='contemplacoes' and (p_referencia is null or c.id=p_referencia)
      and c.status='contemplada' and c.contemplada and v.status='confirmada' and cl.status='ativo'
      and c.data_contemplacao >= coalesce((r.ativa_desde at time zone 'America/Cuiaba')::date,r.hora_local::date)
      and c.data_contemplacao<=r.hora_local::date
      and coalesce(c.contemplacao_atualizada_em,c.updated_at) >= coalesce(r.ativa_desde, date_trunc('day',now()))
      and (r.participante_id is null or coalesce(c.participante_comercial_id,v.participante_comercial_id,cl.participante_comercial_id)=r.participante_id)
  ), normalizada as (
    select c.*, public.whatsapp_regua_numero(c.telefone) n from carteira c
  )
  select c.id, chave_envio.chave,
    c.n,c.nome,c.cliente,c.pdf,c.variaveis
  from r cross join normalizada c
  join public.whatsapp_autorizacoes_regua a on a.empresa_id=r.empresa_id and a.numero=c.n
    and a.finalidade=case when r.publico in ('leads','contatos') then 'comercial' else 'servico' end
  cross join lateral (select case
    when r.publico in ('leads','contatos') then c.n
    when r.publico='boletos' then (c.variaveis->>'cota_id')||':'||c.periodo
    else c.id::text||':'||c.periodo end as chave) chave_envio
  where c.n ~ '^[1-9][0-9]{7,14}$' and not exists (
    select 1 from public.whatsapp_descadastros d where d.empresa_id=r.empresa_id and d.numero=c.n)
    and (r.publico in ('leads','contatos') or not exists (
      select 1 from public.whatsapp_regua_envios_servico s
      where s.empresa_id=r.empresa_id and s.publico=r.publico and s.chave=chave_envio.chave));
$$;

create function public.whatsapp_regua_captar(p_empresa uuid,p_regua uuid)
returns integer language sql security invoker set search_path=pg_catalog as $$
  with novos as (
    insert into public.whatsapp_regua_destinatarios(empresa_id,regua_id,referencia_id,chave,numero,proximo_em)
    select p_empresa,p_regua,p.referencia_id,p.chave,p.numero,now()+make_interval(hours=>e.espera_horas)
    from public.whatsapp_regua_publico(p_empresa,p_regua) p
    join public.whatsapp_reguas_comerciais r on r.empresa_id=p_empresa and r.id=p_regua and r.status='ativa'
    join public.whatsapp_regua_etapas e on e.empresa_id=r.empresa_id and e.regua_id=r.id and e.ordem=1
    where not exists (select 1 from public.whatsapp_regua_destinatarios d where d.regua_id=r.id and d.chave=p.chave)
    order by p.referencia_id limit 250 on conflict (regua_id,chave) do nothing returning 1
  ) select count(*)::int from novos;
$$;

create function public.whatsapp_regua_fila(p_empresa uuid,p_regua uuid)
returns setof public.whatsapp_regua_destinatarios
language sql stable security invoker set search_path=pg_catalog as $$
  select d.* from public.whatsapp_regua_destinatarios d
  join public.whatsapp_reguas_comerciais r on r.empresa_id=d.empresa_id and r.id=d.regua_id
  left join public.whatsapp_conversas c on c.empresa_id=d.empresa_id and c.instancia_id=r.instancia_id and c.numero=d.numero
  where d.empresa_id=p_empresa and d.regua_id=p_regua and d.status in ('pendente','aguarda_resposta')
    and (d.proximo_em<=now() or c.ultima_recebida_em>=d.ultimo_envio_em)
  order by (c.ultima_recebida_em>=d.ultimo_envio_em) desc nulls last, d.proximo_em, d.id limit 12;
$$;

create or replace function public.whatsapp_criar_rascunho_regua(p_empresa uuid,p_usuario uuid,p_config jsonb)
returns uuid language plpgsql security invoker set search_path=pg_catalog as $$
declare
  nova uuid;
  instancia uuid := (p_config->>'instancia_id')::uuid;
  fonte text := coalesce(p_config->>'publico','leads');
  etapa_crm uuid := (p_config->>'etapa_crm_id')::uuid;
  responsavel uuid := (p_config->>'responsavel_id')::uuid;
  participante uuid := (p_config->>'participante_id')::uuid;
begin
  if not exists (select 1 from public.empresa_usuarios eu join public.usuarios u on u.id=eu.usuario_id
    where eu.empresa_id=p_empresa and eu.usuario_id=p_usuario and eu.ativo and u.ativo)
    then raise exception 'Vínculo ativo necessário'; end if;
  if etapa_crm is not null and (fonte<>'leads' or not exists (
    select 1 from public.crm_funil_etapas e where e.empresa_id=p_empresa and e.id=etapa_crm
      and e.is_ativo and not e.is_won and not e.is_lost)) then raise exception 'Etapa comercial inválida'; end if;
  if responsavel is not null and (fonte not in ('leads','contatos') or not exists (
    select 1 from public.empresa_usuarios eu join public.usuarios u on u.id=eu.usuario_id
      where eu.empresa_id=p_empresa and eu.usuario_id=responsavel and eu.ativo and u.ativo))
    then raise exception 'Responsável fora da empresa'; end if;
  if participante is not null and (fonte in ('leads','contatos') or not exists (
    select 1 from public.participantes_comerciais pc where pc.empresa_id=p_empresa and pc.id=participante))
    then raise exception 'Consultor fora da empresa'; end if;
  if jsonb_typeof(p_config->'etapas') is distinct from 'array' then raise exception 'Etapas inválidas'; end if;
  if jsonb_array_length(p_config->'etapas') not between 1 and 20 or exists (
    select 1 from jsonb_array_elements(p_config->'etapas') with ordinality as e(etapa,ordem)
    where (e.etapa->>'ordem')::int is distinct from e.ordem or not exists (
      select 1 from public.whatsapp_instancias i
      join public.whatsapp_templates t on t.empresa_id=i.empresa_id and t.waba_id=i.waba_id
      join public.whatsapp_instancia_modelos m on m.id=i.modelo_id
      where i.empresa_id=p_empresa and i.id=instancia and i.ativo and i.status='conectado'
        and m.ativo and m.permite_templates and m.modo<>'meta_teste'
        and t.id=(e.etapa->>'template_id')::uuid and t.meta_id is not null and upper(t.status)='APPROVED'
    )) then raise exception 'Confira os modelos de cada etapa'; end if;
  insert into public.whatsapp_reguas_comerciais(empresa_id,instancia_id,nome,publico,etapa_crm_id,responsavel_id,
    participante_id,origem,hora_inicio,hora_fim,dias,intervalo_segundos,dia_mensal,criado_por_id,resposta_tipo,resposta_legenda)
  values(p_empresa,instancia,p_config->>'nome',fonte,etapa_crm,responsavel,participante,p_config->>'origem',
    p_config->>'hora_inicio',p_config->>'hora_fim',array(select value::int from jsonb_array_elements_text(p_config->'dias')),
    (p_config->>'intervalo_segundos')::int,coalesce((p_config->>'dia_mensal')::int,1),p_usuario,
    p_config->>'resposta_tipo',p_config->>'resposta_legenda') returning id into nova;
  insert into public.whatsapp_regua_etapas(empresa_id,regua_id,ordem,espera_horas,template_id,variaveis)
  select p_empresa,nova,ordem,espera_horas,template_id,variaveis
  from jsonb_to_recordset(p_config->'etapas') as e(ordem integer,espera_horas integer,template_id uuid,variaveis jsonb);
  return nova;
end;
$$;

create function public.whatsapp_regua_reservar(
  p_id uuid,p_empresa uuid,p_instancia uuid,p_usuario uuid,p_para text,p_tipo text,
  p_conteudo text,p_template text,p_destinatario uuid,p_etapa integer)
returns boolean language plpgsql security invoker set search_path=pg_catalog as $$
declare d record; r record; c record; fuso timestamp; reservado boolean;
begin
  select * into d from public.whatsapp_regua_destinatarios where id=p_destinatario and empresa_id=p_empresa for update;
  if not found or d.status<>'processando' or d.mensagem_id is distinct from p_id or d.etapa<>p_etapa
    or d.numero<>p_para then return false; end if;
  select * into r from public.whatsapp_reguas_comerciais where id=d.regua_id and empresa_id=p_empresa for update;
  if not found or r.status<>'ativa' or r.instancia_id<>p_instancia
    or coalesce(r.ativada_por_id,r.criado_por_id)<>p_usuario then return false; end if;
  if not exists (select 1 from public.whatsapp_regua_publico(p_empresa,r.id,d.referencia_id) p where p.chave=d.chave and p.numero=p_para)
    then return false; end if;
  fuso:=now() at time zone 'America/Cuiaba';
  if not (extract(dow from fuso)::int=any(r.dias)) or to_char(fuso,'HH24:MI')<r.hora_inicio
    or to_char(fuso,'HH24:MI')>=r.hora_fim
    or r.ultimo_disparo_em>now()-make_interval(secs=>r.intervalo_segundos) then return false; end if;
  select * into c from public.whatsapp_conversas where empresa_id=p_empresa and instancia_id=p_instancia and numero=p_para for update;
  if p_etapa=0 then
    if c.status is distinct from 'aberta' or p_tipo is distinct from r.resposta_tipo
      or c.ultima_recebida_em is null or c.ultima_recebida_em<d.ultimo_envio_em
      or c.ultima_recebida_em<=now()-interval '24 hours' or c.ultima_recebida_em>now() then return false; end if;
  elsif p_tipo<>'template' or coalesce(c.ultima_recebida_em>=d.ultimo_envio_em,false) then return false;
  end if;
  reservado:=public.whatsapp_reservar_envio(p_id,p_empresa,p_instancia,p_usuario,p_para,
    case when p_tipo='template' then 'template' else 'text' end,p_conteudo,p_template);
  if reservado then
    if r.publico not in ('leads','contatos') then
      insert into public.whatsapp_regua_envios_servico(empresa_id,publico,chave,mensagem_id)
      values(p_empresa,r.publico,d.chave,p_id);
    end if;
    update public.whatsapp_mensagens set tipo=p_tipo where id=p_id and empresa_id=p_empresa;
    update public.whatsapp_reguas_comerciais set ultimo_disparo_em=now() where id=r.id and empresa_id=p_empresa;
  end if;
  return reservado;
end;
$$;
revoke all on function public.whatsapp_regua_reservar(uuid,uuid,uuid,uuid,text,text,text,text,uuid,integer) from public,anon,authenticated;
grant execute on function public.whatsapp_regua_reservar(uuid,uuid,uuid,uuid,text,text,text,text,uuid,integer) to service_role;

create function public.whatsapp_regua_descadastrar()
returns trigger language plpgsql security invoker set search_path=pg_catalog as $$
begin
  if new.direcao='recebida' and lower(trim(coalesce(new.conteudo,''))) in ('sair','stop','cancelar envio','descadastrar') then
    insert into public.whatsapp_descadastros(empresa_id,numero)
    values (new.empresa_id,new.contato_numero) on conflict do nothing;
  end if;
  return new;
end;
$$;
create trigger whatsapp_regua_descadastro after insert on public.whatsapp_mensagens
for each row execute function public.whatsapp_regua_descadastrar();

revoke all on function public.whatsapp_regua_numero(text), public.whatsapp_regua_publico(uuid,uuid,uuid),
  public.whatsapp_regua_captar(uuid,uuid), public.whatsapp_regua_fila(uuid,uuid), public.whatsapp_regua_descadastrar() from public,anon,authenticated;
grant execute on function public.whatsapp_regua_numero(text), public.whatsapp_regua_publico(uuid,uuid,uuid),
  public.whatsapp_regua_captar(uuid,uuid), public.whatsapp_regua_fila(uuid,uuid), public.whatsapp_regua_descadastrar() to service_role;

commit;
notify pgrst,'reload schema';
