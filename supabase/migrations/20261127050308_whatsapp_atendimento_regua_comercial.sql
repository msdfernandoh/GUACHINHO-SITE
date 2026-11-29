-- Adaptado do atendimento, internal context e régua comercial DK. Somente estrutura.
-- Login, clientes, leads, empresas, instâncias, credenciais e mensagens são os do ERP.
begin;
create table public.whatsapp_instancia_usuarios (
 empresa_id uuid not null references public.empresas(id), instancia_id uuid not null,
 usuario_id uuid not null references public.usuarios(id),
 primary key(empresa_id,instancia_id,usuario_id),
 foreign key(empresa_id,instancia_id) references public.whatsapp_instancias(empresa_id,id)
);
create table public.whatsapp_filas (
 id uuid primary key default gen_random_uuid(), empresa_id uuid not null references public.empresas(id),
 nome text not null check(length(trim(nome)) between 2 and 80), ativo boolean not null default true,
 unique(empresa_id,id), unique(empresa_id,nome)
);
create table public.whatsapp_fila_usuarios (
 empresa_id uuid not null, fila_id uuid not null, usuario_id uuid not null references public.usuarios(id),
 primary key(empresa_id,fila_id,usuario_id), foreign key(empresa_id,fila_id) references public.whatsapp_filas(empresa_id,id)
);
create table public.whatsapp_conversas (
 id uuid primary key default gen_random_uuid(), empresa_id uuid not null, instancia_id uuid not null,
 numero text not null check(numero ~ '^[1-9][0-9]{7,14}$'), nome text, cliente_id uuid references public.clientes(id), lead_id uuid references public.leads(id),
 responsavel_id uuid references public.usuarios(id), fila_id uuid,
 status text not null default 'aberta' check(status in ('aberta','encerrada')),
 ultima_recebida_em timestamptz, ultima_mensagem_em timestamptz not null default now(),
 encerrada_em timestamptz, revisao integer not null default 1, criada_em timestamptz not null default now(),
 unique(empresa_id,id), unique(empresa_id,instancia_id,numero),
 foreign key(empresa_id,instancia_id) references public.whatsapp_instancias(empresa_id,id),
 foreign key(empresa_id,fila_id) references public.whatsapp_filas(empresa_id,id)
);
create index whatsapp_conversas_fila on public.whatsapp_conversas(empresa_id,status,ultima_mensagem_em desc,id);
create index whatsapp_conversas_responsavel on public.whatsapp_conversas(empresa_id,responsavel_id);
create table public.whatsapp_midias (
 id uuid primary key default gen_random_uuid(), empresa_id uuid not null, instancia_id uuid not null,
 conversa_id uuid not null, criado_por_id uuid not null references public.usuarios(id),
 media_id text not null check(media_id ~ '^[0-9]{5,40}$'), criada_em timestamptz not null default now(),
 unique(empresa_id,instancia_id,media_id),
 foreign key(empresa_id,instancia_id) references public.whatsapp_instancias(empresa_id,id),
 foreign key(empresa_id,conversa_id) references public.whatsapp_conversas(empresa_id,id)
);
-- Separação física: notas e resumos não são mensagens e nunca fazem parte da outbox.
create table public.whatsapp_notas_internas (
 id uuid primary key default gen_random_uuid(), empresa_id uuid not null, conversa_id uuid not null,
 autor_id uuid not null references public.usuarios(id), conteudo text not null check(length(trim(conteudo)) between 1 and 8000),
 criada_em timestamptz not null default now(), foreign key(empresa_id,conversa_id) references public.whatsapp_conversas(empresa_id,id)
);
create index whatsapp_notas_conversa on public.whatsapp_notas_internas(empresa_id,conversa_id,criada_em desc,id);
create table public.whatsapp_resumos (
 empresa_id uuid not null, conversa_id uuid primary key, autor_id uuid not null references public.usuarios(id),
 conteudo text not null check(length(trim(conteudo)) between 1 and 12000), inicio timestamptz not null, fim timestamptz not null check(fim>inicio),
 quantidade integer not null check(quantidade>0), parcial boolean not null default false, gerado_em timestamptz not null default now(),
 foreign key(empresa_id,conversa_id) references public.whatsapp_conversas(empresa_id,id)
);
create table public.whatsapp_conversa_eventos (
 id uuid primary key default gen_random_uuid(), empresa_id uuid not null, conversa_id uuid not null,
 autor_id uuid references public.usuarios(id), tipo text not null, dados jsonb not null default '{}', criada_em timestamptz not null default now(),
 foreign key(empresa_id,conversa_id) references public.whatsapp_conversas(empresa_id,id)
);
create index whatsapp_conversa_eventos_lista on public.whatsapp_conversa_eventos(empresa_id,conversa_id,criada_em desc);
create table public.whatsapp_reguas_comerciais (
 id uuid primary key default gen_random_uuid(), empresa_id uuid not null references public.empresas(id), instancia_id uuid not null,
 nome text not null check(length(trim(nome)) between 2 and 120), etapa_crm_id uuid not null references public.crm_funil_etapas(id),
 responsavel_id uuid references public.usuarios(id), origem text,
 status text not null default 'rascunho' check(status in ('rascunho','ativa','pausada','arquivada')),
 hora_inicio text not null default '09:00' check(hora_inicio ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
 hora_fim text not null default '18:00' check(hora_fim ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' and hora_fim>hora_inicio),
 dias integer[] not null default '{1,2,3,4,5}' check(cardinality(dias)>0 and dias <@ array[0,1,2,3,4,5,6]),
 intervalo_segundos integer not null default 60 check(intervalo_segundos between 60 and 3600),
 criado_por_id uuid not null references public.usuarios(id), cursor_lead_id uuid, ultima_captacao_em timestamptz,
 criada_em timestamptz not null default now(), unique(empresa_id,id),
 foreign key(empresa_id,instancia_id) references public.whatsapp_instancias(empresa_id,id)
);
create table public.whatsapp_regua_etapas (
 id uuid primary key default gen_random_uuid(), empresa_id uuid not null, regua_id uuid not null, ordem integer not null check(ordem between 1 and 20),
 espera_horas integer not null check(espera_horas between 0 and 8760), template_id uuid not null references public.whatsapp_templates(id),
 variaveis jsonb not null default '{}', unique(regua_id,ordem), unique(empresa_id,id),
 foreign key(empresa_id,regua_id) references public.whatsapp_reguas_comerciais(empresa_id,id)
);
create table public.whatsapp_regua_inscricoes (
 id uuid primary key default gen_random_uuid(), empresa_id uuid not null, regua_id uuid not null, lead_id uuid not null references public.leads(id),
 numero text not null check(numero ~ '^[1-9][0-9]{7,14}$'), etapa_atual integer not null default 1,
 status text not null default 'ativa' check(status in ('ativa','pausada','respondeu','concluida','fora_publico','incerta')),
 motivo text, proximo_em timestamptz not null default now(), inscrita_em timestamptz not null default now(), ultimo_envio_em timestamptz,
 unique(regua_id,lead_id), unique(regua_id,numero), unique(empresa_id,id),
 foreign key(empresa_id,regua_id) references public.whatsapp_reguas_comerciais(empresa_id,id)
);
create index whatsapp_regua_inscricoes_pendentes on public.whatsapp_regua_inscricoes(empresa_id,regua_id,proximo_em) where status='ativa';
create table public.whatsapp_regua_envios (
 id uuid primary key default gen_random_uuid(), empresa_id uuid not null, inscricao_id uuid not null, etapa_id uuid not null,
 status text not null default 'pendente' check(status in ('pendente','processando','enviado','cancelado','falhou','incerto')),
 mensagem_id uuid unique, motivo text, criada_em timestamptz not null default now(), processado_em timestamptz,
 unique(inscricao_id,etapa_id), foreign key(empresa_id,inscricao_id) references public.whatsapp_regua_inscricoes(empresa_id,id),
 foreign key(empresa_id,etapa_id) references public.whatsapp_regua_etapas(empresa_id,id)
);
create table public.whatsapp_operacao_leases (
 chave text primary key, dono uuid not null, expira_em timestamptz not null
);
create table public.whatsapp_regua_execucoes (
 id uuid primary key default gen_random_uuid(), empresa_id uuid not null references public.empresas(id), regua_id uuid not null,
 iniciada_em timestamptz not null default now(), finalizada_em timestamptz, resultado jsonb not null default '{}',
 foreign key(empresa_id,regua_id) references public.whatsapp_reguas_comerciais(empresa_id,id)
);
-- APIs internas revalidam usuário, empresa, instância e responsabilidade. Nunca expor outbox/notas ao REST do cliente.
do $$ declare t text; begin
 foreach t in array array['whatsapp_instancia_usuarios','whatsapp_filas','whatsapp_fila_usuarios','whatsapp_conversas','whatsapp_midias','whatsapp_notas_internas','whatsapp_resumos','whatsapp_conversa_eventos','whatsapp_reguas_comerciais','whatsapp_regua_etapas','whatsapp_regua_inscricoes','whatsapp_regua_envios','whatsapp_operacao_leases','whatsapp_regua_execucoes'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 execute format('grant all on public.%I to service_role',t);
 end loop;
end $$;
create function public.whatsapp_obter_lease(p_chave text,p_dono uuid,p_segundos integer default 180) returns boolean
language sql security invoker set search_path=pg_catalog as $$
 with adquirido as (insert into public.whatsapp_operacao_leases(chave,dono,expira_em) values(p_chave,p_dono,now()+make_interval(secs=>least(greatest(p_segundos,30),600)))
 on conflict(chave) do update set dono=excluded.dono,expira_em=excluded.expira_em where public.whatsapp_operacao_leases.expira_em<now() returning 1) select exists(select 1 from adquirido);
$$;
create function public.whatsapp_liberar_lease(p_chave text,p_dono uuid) returns void language sql security invoker set search_path=pg_catalog as $$
 delete from public.whatsapp_operacao_leases where chave=p_chave and dono=p_dono;
$$;
-- Reserva atômica da etapa. Nunca reenvia um job processando/incerto após falha de rede.
create function public.whatsapp_reivindicar_etapa(p_empresa uuid,p_inscricao uuid,p_etapa uuid) returns uuid language plpgsql security invoker set search_path=pg_catalog as $$
declare resultado uuid; begin
 insert into public.whatsapp_regua_envios(empresa_id,inscricao_id,etapa_id,status)
 values(p_empresa,p_inscricao,p_etapa,'processando') on conflict(inscricao_id,etapa_id) do nothing returning id into resultado;
 return resultado;
end; $$;
-- Alimentação das conversas a partir do histórico canônico, também para ecos do celular.
create function public.whatsapp_indexar_conversa() returns trigger language plpgsql security invoker set search_path=pg_catalog as $$
begin
 if new.instancia_id is null or new.contato_numero !~ '^[1-9][0-9]{7,14}$' or new.status='reconciled' then return new; end if;
 insert into public.whatsapp_conversas(empresa_id,instancia_id,numero,nome,ultima_recebida_em,ultima_mensagem_em)
 values(new.empresa_id,new.instancia_id,new.contato_numero,new.contato_nome,case when new.direcao='recebida' then new.criada_em end,new.criada_em)
 on conflict(empresa_id,instancia_id,numero) do update set
 nome=coalesce(excluded.nome,public.whatsapp_conversas.nome),
 ultima_mensagem_em=greatest(public.whatsapp_conversas.ultima_mensagem_em,excluded.ultima_mensagem_em),
 ultima_recebida_em=greatest(public.whatsapp_conversas.ultima_recebida_em,excluded.ultima_recebida_em),
 revisao=case when excluded.ultima_mensagem_em>public.whatsapp_conversas.ultima_mensagem_em
   then public.whatsapp_conversas.revisao+1 else public.whatsapp_conversas.revisao end,
 status=case when excluded.ultima_recebida_em is not null and (public.whatsapp_conversas.encerrada_em is null or excluded.ultima_recebida_em>public.whatsapp_conversas.encerrada_em) then 'aberta' else public.whatsapp_conversas.status end;
 if new.direcao='recebida' then
 update public.whatsapp_regua_inscricoes e set status='respondeu',motivo='Cliente respondeu; acompanhamento automático interrompido.'
 from public.whatsapp_reguas_comerciais r where e.regua_id=r.id and e.empresa_id=new.empresa_id and r.instancia_id=new.instancia_id and e.numero=new.contato_numero
 and e.status='ativa' and new.criada_em>=e.inscrita_em;
 end if;
 return new;
end; $$;
create trigger whatsapp_indexar_conversa_insert after insert on public.whatsapp_mensagens for each row execute function public.whatsapp_indexar_conversa();
-- Indexação dos registros existentes sem alterar mensagens ou clientes.
insert into public.whatsapp_conversas(empresa_id,instancia_id,numero,ultima_recebida_em,ultima_mensagem_em)
select empresa_id,instancia_id,contato_numero,max(criada_em) filter(where direcao='recebida'),max(criada_em)
from public.whatsapp_mensagens where instancia_id is not null and contato_numero ~ '^[1-9][0-9]{7,14}$' and coalesce(status,'')<>'reconciled'
group by empresa_id,instancia_id,contato_numero on conflict do nothing;
revoke all on function public.whatsapp_obter_lease(text,uuid,integer),public.whatsapp_liberar_lease(text,uuid),public.whatsapp_reivindicar_etapa(uuid,uuid,uuid),public.whatsapp_indexar_conversa() from public,anon,authenticated;
grant execute on function public.whatsapp_obter_lease(text,uuid,integer),public.whatsapp_liberar_lease(text,uuid),public.whatsapp_reivindicar_etapa(uuid,uuid,uuid),public.whatsapp_indexar_conversa() to service_role;
-- Revalidação final no banco, incluindo janela de atendimento e estado atual do CRM.
create function public.whatsapp_reservar_operacao(p_id uuid,p_empresa uuid,p_instancia uuid,p_usuario uuid,p_para text,p_tipo text,p_conteudo text,p_template text,p_inscricao uuid default null) returns boolean
language plpgsql security invoker set search_path=pg_catalog as $$
declare c record; e record; r record; l record; ok boolean; fuso timestamp; numero_lead text; begin
 if p_tipo not in ('text','template','image','audio','video','document') then raise exception 'Tipo não enviável'; end if;
 select * into c from public.whatsapp_conversas where empresa_id=p_empresa and instancia_id=p_instancia and numero=p_para for update;
 if not found or c.status<>'aberta' then raise exception 'Conversa indisponível'; end if;
 if exists(select 1 from public.whatsapp_descadastros where empresa_id=p_empresa and numero=p_para) then raise exception 'Contato descadastrado'; end if;
 if p_tipo<>'template' and (c.ultima_recebida_em is null or c.ultima_recebida_em<=now()-interval '24 hours' or c.ultima_recebida_em>now()) then raise exception 'Fora da janela de atendimento de 24 horas; use modelo aprovado'; end if;
 if p_inscricao is not null then
 if p_tipo<>'template' then raise exception 'Envio automático exige modelo'; end if;
 select * into e from public.whatsapp_regua_inscricoes where empresa_id=p_empresa and id=p_inscricao for update;
 if not found or e.status<>'ativa' or e.numero<>p_para or e.proximo_em>now() then raise exception 'Inscrição indisponível'; end if;
 select * into r from public.whatsapp_reguas_comerciais where empresa_id=p_empresa and id=e.regua_id for share;
 if not found or r.status<>'ativa' or r.instancia_id<>p_instancia then raise exception 'Régua indisponível'; end if;
 fuso:=now() at time zone 'America/Cuiaba';
 if not (extract(dow from fuso)::int=any(r.dias)) or to_char(fuso,'HH24:MI')<r.hora_inicio
   or to_char(fuso,'HH24:MI')>=r.hora_fim then raise exception 'Fora do horário da régua'; end if;
 select * into l from public.leads where empresa_id=p_empresa and id=e.lead_id for share;
 if not found or l.fechado or l.fechado_at is not null or l.perdido_at is not null or l.status ~* 'fechado|ganho|perdido|cancelad|arquivad'
 or l.etapa_id is distinct from r.etapa_crm_id or (r.responsavel_id is not null and l.srd_responsavel_id is distinct from r.responsavel_id)
 or (r.origem is not null and l.origem is distinct from r.origem) then raise exception 'Lead fora do público'; end if;
 numero_lead:=regexp_replace(coalesce(l.whatsapp,''),'[^0-9]','','g');
 if length(numero_lead) in (10,11) then numero_lead:='55'||numero_lead; end if;
 if numero_lead<>p_para then raise exception 'Telefone do lead mudou'; end if;
 if c.ultima_recebida_em>=e.inscrita_em then raise exception 'Cliente respondeu'; end if;
 end if;
 ok:=public.whatsapp_reservar_envio(p_id,p_empresa,p_instancia,p_usuario,p_para,case when p_tipo='template' then 'template' else 'text' end,p_conteudo,p_template);
 if ok then update public.whatsapp_mensagens set tipo=p_tipo where id=p_id and empresa_id=p_empresa; end if;
 return ok;
end; $$;
revoke all on function public.whatsapp_reservar_operacao(uuid,uuid,uuid,uuid,text,text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.whatsapp_reservar_operacao(uuid,uuid,uuid,uuid,text,text,text,text,uuid) to service_role;

create function public.whatsapp_criar_rascunho_regua(p_empresa uuid,p_usuario uuid,p_config jsonb)
returns uuid language plpgsql security invoker set search_path=pg_catalog as $$
declare nova uuid; instancia uuid := (p_config->>'instancia_id')::uuid;
begin
 if not exists(select 1 from public.empresa_usuarios eu join public.usuarios u on u.id=eu.usuario_id
   where eu.empresa_id=p_empresa and eu.usuario_id=p_usuario and eu.ativo and u.ativo)
   then raise exception 'Vínculo ativo necessário'; end if;
 if not exists(select 1 from public.crm_funil_etapas e where e.empresa_id=p_empresa
   and e.id=(p_config->>'etapa_crm_id')::uuid and e.is_ativo and not e.is_won and not e.is_lost)
   then raise exception 'Etapa comercial inválida'; end if;
 if p_config->>'responsavel_id' is not null and not exists(
   select 1 from public.empresa_usuarios eu join public.usuarios u on u.id=eu.usuario_id
   where eu.empresa_id=p_empresa and eu.usuario_id=(p_config->>'responsavel_id')::uuid and eu.ativo and u.ativo)
   then raise exception 'Responsável fora da empresa'; end if;
 if jsonb_typeof(p_config->'etapas') is distinct from 'array' then raise exception 'Etapas inválidas'; end if;
 if jsonb_array_length(p_config->'etapas') not between 1 and 20 or exists (
   select 1 from jsonb_array_elements(p_config->'etapas') with ordinality as e(etapa,ordem)
   where (e.etapa->>'ordem')::int is distinct from e.ordem or not exists (
     select 1 from public.whatsapp_instancias i
     join public.whatsapp_templates t on t.empresa_id=i.empresa_id and t.waba_id=i.waba_id
     join public.whatsapp_instancia_modelos m on m.id=i.modelo_id
     where i.empresa_id=p_empresa and i.id=instancia and i.ativo and i.status='conectado'
       and m.ativo and m.modo<>'meta_teste'
       and t.id=(e.etapa->>'template_id')::uuid and upper(t.status)='APPROVED'
   )) then raise exception 'Confira os modelos de cada etapa'; end if;

 insert into public.whatsapp_reguas_comerciais(empresa_id,instancia_id,nome,etapa_crm_id,responsavel_id,origem,
   hora_inicio,hora_fim,dias,intervalo_segundos,criado_por_id)
 values(p_empresa,instancia,p_config->>'nome',(p_config->>'etapa_crm_id')::uuid,(p_config->>'responsavel_id')::uuid,
   p_config->>'origem',p_config->>'hora_inicio',p_config->>'hora_fim',
   array(select value::int from jsonb_array_elements_text(p_config->'dias')), (p_config->>'intervalo_segundos')::int,p_usuario)
 returning id into nova;
 insert into public.whatsapp_regua_etapas(empresa_id,regua_id,ordem,espera_horas,template_id,variaveis)
 select p_empresa,nova,ordem,espera_horas,template_id,variaveis
 from jsonb_to_recordset(p_config->'etapas') as e(ordem integer,espera_horas integer,template_id uuid,variaveis jsonb);
 return nova;
end; $$;
revoke all on function public.whatsapp_criar_rascunho_regua(uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.whatsapp_criar_rascunho_regua(uuid,uuid,jsonb) to service_role;
commit;
notify pgrst,'reload schema';
