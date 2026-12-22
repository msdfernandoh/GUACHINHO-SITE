import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { afterAll, beforeAll, expect, it } from "vitest";

const empresa = "11111111-1111-4111-8111-111111111111";
const outra = "22222222-2222-4222-8222-222222222222";
const autor = "33333333-3333-4333-8333-333333333333";
const instancia = "44444444-4444-4444-8444-444444444444";
const modelo = "55555555-5555-4555-8555-555555555555";
const contato = "66666666-6666-4666-8666-666666666666";
const mensagem = "77777777-7777-4777-8777-777777777777";
const telefone = "5566999991234";
const db = new PGlite();
const carregar = (nome: string) => db.exec(readFileSync("../supabase/migrations/" + nome + ".sql", "utf8"));

beforeAll(async () => {
  await db.exec([
    "CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;",
    "CREATE SCHEMA auth; CREATE SCHEMA storage;",
    "CREATE TABLE storage.buckets(id text primary key,name text,public boolean,file_size_limit int,allowed_mime_types text[]);",
    "CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS 'SELECT null::uuid';",
    "CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql AS 'SELECT current_user::text';",
    "CREATE FUNCTION public.can_read_tenant_internal(uuid) RETURNS boolean LANGUAGE sql AS 'SELECT true';",
    "CREATE FUNCTION public.can_write_tenant_internal(uuid) RETURNS boolean LANGUAGE sql AS 'SELECT true';",
    "CREATE FUNCTION public.is_platform_superadmin() RETURNS boolean LANGUAGE sql AS 'SELECT false';",
    "CREATE FUNCTION public.current_usuario_id() RETURNS uuid LANGUAGE sql AS 'SELECT auth.uid()';",
    "CREATE FUNCTION public.registrar_auditoria_platform() RETURNS trigger LANGUAGE plpgsql AS 'BEGIN RETURN coalesce(NEW,OLD); END';",
    "CREATE TABLE empresas(id uuid PRIMARY KEY,configuracoes jsonb,updated_at timestamptz);",
    "CREATE TABLE usuarios(id uuid PRIMARY KEY,ativo boolean DEFAULT true);",
    "CREATE TABLE empresa_usuarios(empresa_id uuid,usuario_id uuid,ativo boolean DEFAULT true);",
    "CREATE TABLE erp_modulos_catalogo(codigo text PRIMARY KEY,nome text,descricao text,status text,estado_produto text,categoria text);",
    "CREATE TABLE plataforma_auditoria(usuario_id uuid,acao text,entidade_tipo text,entidade_id uuid,campos_alterados jsonb);",
    "CREATE TABLE crm_funil_etapas(id uuid primary key,empresa_id uuid,is_ativo boolean,is_won boolean,is_lost boolean);",
    "CREATE TABLE leads(id uuid primary key, empresa_id uuid, whatsapp text, nome text, etapa_id uuid, origem text, srd_responsavel_id uuid, fechado boolean, fechado_at timestamptz, perdido_at timestamptz,status text);",
    "CREATE TABLE contatos_usuario(id uuid primary key,empresa_id uuid,usuario_id uuid,telefone text,nome text);",
    "CREATE TABLE participantes_comerciais(id uuid primary key,empresa_id uuid);",
    "CREATE TABLE clientes(id uuid primary key,empresa_id uuid,telefone text,nome text,status text,participante_comercial_id uuid,nao_executar_boleto_automatico boolean);",
    "CREATE TABLE vendas(id uuid primary key,empresa_id uuid,cliente_id uuid,status text,participante_comercial_id uuid);",
    "CREATE TABLE cotas_definitivas(id uuid primary key,empresa_id uuid,venda_id uuid,grupo_id uuid,numero_grupo text,numero_cota text,status text,participante_comercial_id uuid,contemplada boolean,data_contemplacao date,valor_credito_contemplacao numeric,tipo_contemplacao text,contemplacao_atualizada_em timestamptz,updated_at timestamptz);",
    "CREATE TABLE vendas_boletos_envios(id uuid primary key,empresa_id uuid,venda_id uuid,cota_id uuid,competencia text,status_boleto text,arquivo_storage_path text);",
    "CREATE TABLE cotas_boletos(empresa_id uuid,cota_definitiva_id uuid,competencia text,status text);",
    "CREATE TABLE extratos_clientes_envios(empresa_id uuid,cliente_id uuid,competencia date);",
  ].join("\n"));
  // O checkout pode guardar apenas o marcador da migration já instalada.
  const caminho = "supabase/migrations/310_whatsapp_cloud_api_multiempresa.sql";
  const base = readFileSync("../" + caminho, "utf8");
  await db.exec(base.trim() === ";" ? execFileSync("git", ["show", "HEAD:" + caminho], { encoding: "utf8" }) : base);
  await db.query("insert into empresas(id) values ($1),($2)", [empresa, outra]);
  await db.query("insert into usuarios(id) values ($1)", [autor]);
  await db.query("insert into empresa_usuarios values ($1,$2,true)", [empresa, autor]);
  await db.query("insert into empresa_whatsapp_conexoes(id,empresa_id,waba_id,phone_number_id,numero_exibicao,token_cifrado) values ($1,$2,'123456','234567','+5566999991234','cifrado')", [instancia, empresa]);
  await carregar("332_whatsapp_instancias");
  await db.exec("alter table whatsapp_mensagens add column if not exists payload jsonb");
  await carregar("349_whatsapp_templates_envios");
  await carregar("20261127050308_whatsapp_atendimento_regua_comercial");
  await carregar("20261129202338_whatsapp_regua_inteligente");
  await carregar("367_whatsapp_nono_digito");
  await db.query("insert into whatsapp_templates(id,empresa_id,waba_id,nome,idioma,status,meta_id,categoria) values($1,$2,'123456','teste','pt_BR','APPROVED','87654','UTILITY')", [modelo, empresa]);
}, 30000);
afterAll(async () => db.close());

it("captura somente contatos autorizados da empresa, reserva uma vez e respeita o descadastro", async () => {
  await db.query("insert into contatos_usuario values ($1,$2,$3,'(66) 99999-1234','Contato'),($4,$5,$3,'(66) 99999-1234','Outra empresa')",
    [contato, empresa, autor, mensagem, outra]);
  const config = {
    nome: "Régua de contatos", publico: "contatos", instancia_id: instancia, responsavel_id: autor,
    hora_inicio: "00:00", hora_fim: "23:59", dias: [0,1,2,3,4,5,6], intervalo_segundos: 60,
    etapas: [{ ordem: 1, espera_horas: 0, template_id: modelo, variaveis: {} }],
  };
  const criada = await db.query<{ id: string }>("select whatsapp_criar_rascunho_regua($1,$2,$3) id", [empresa, autor, config]);
  const regua = criada.rows[0].id;
  await db.query("update whatsapp_reguas_comerciais set status='ativa' where id=$1", [regua]);
  const captar = () => db.query<{ total: number }>("select whatsapp_regua_captar($1,$2) total", [empresa, regua]);
  expect((await captar()).rows[0].total).toBe(0);
  await db.query("insert into whatsapp_autorizacoes_regua(empresa_id,numero,finalidade,registrado_por) values ($1,$2,'comercial',$3)", [empresa, telefone, autor]);
  expect((await captar()).rows[0].total).toBe(1);
  expect((await captar()).rows[0].total).toBe(0);
  const { rows } = await db.query<{ id: string; referencia_id: string }>("select * from whatsapp_regua_fila($1,$2)", [empresa, regua]);
  expect(rows[0].referencia_id).toBe(contato);
  await db.query("update whatsapp_regua_destinatarios set status='processando',mensagem_id=$1 where id=$2", [mensagem, rows[0].id]);
  const reservar = () => db.query<{ ok: boolean }>(
    "select whatsapp_regua_reservar($1,$2,$3,$4,$5,'template','Modelo','teste',$6,1) ok",
    [mensagem, empresa, instancia, autor, telefone, rows[0].id],
  );
  expect((await reservar()).rows[0].ok).toBe(true);
  expect((await reservar()).rows[0].ok).toBe(false);
  await db.query("insert into whatsapp_mensagens(empresa_id,instancia_id,direcao,contato_numero,tipo,conteudo) values($1,$2,'recebida',$3,'text','SAIR')", [empresa, instancia, telefone]);
  expect((await db.query("select * from whatsapp_regua_publico($1,$2)", [empresa, regua])).rows).toHaveLength(0);
  expect((await db.query("select * from whatsapp_regua_publico($1,$2)", [outra, regua])).rows).toHaveLength(0);
  await db.exec("set role authenticated");
  try {
    await expect(db.query("select * from whatsapp_regua_destinatarios")).rejects.toThrow(/permission denied/);
  } finally {
    await db.exec("reset role");
  }
});

it("identifica o boleto por cota e competência mesmo quando o controle possui duas linhas", async () => {
  const cliente = "88888888-8888-4888-8888-888888888881";
  const venda = "88888888-8888-4888-8888-888888888882";
  const cota = "88888888-8888-4888-8888-888888888883";
  const participante = "88888888-8888-4888-8888-888888888884";
  const numero = "5566999995678";
  await db.query("insert into participantes_comerciais values($1,$2)", [participante, empresa]);
  await db.query("insert into clientes values($1,$2,$3,'Cliente','ativo',$4,false)", [cliente, empresa, numero, participante]);
  await db.query("insert into vendas values($1,$2,$3,'confirmada',$4)", [venda, empresa, cliente, participante]);
  await db.query("insert into cotas_definitivas(id,empresa_id,venda_id,numero_grupo,numero_cota,status) values($1,$2,$3,'1000','0020','ativa')", [cota, empresa, venda]);
  await db.query("insert into whatsapp_autorizacoes_regua(empresa_id,numero,finalidade,registrado_por) values($1,$2,'servico',$3)", [empresa, numero, autor]);
  await db.query(
    "insert into vendas_boletos_envios select gen_random_uuid(),$1::uuid,$2::uuid,$3::uuid,mes,'baixado','boletos/'||$1||'/'||mes||'/'||$3||'/arquivo.pdf' from generate_series(1,2), lateral (select to_char(now() at time zone 'America/Cuiaba','YYYY-MM') mes) m",
    [empresa, venda, cota],
  );
  const config = {
    nome: "Régua de boleto", publico: "boletos", instancia_id: instancia, participante_id: participante,
    hora_inicio: "00:00", hora_fim: "23:59", dias: [0,1,2,3,4,5,6], intervalo_segundos: 60,
    etapas: [{ ordem: 1, espera_horas: 0, template_id: modelo, variaveis: {} }],
  };
  const criar = async () => {
    const { rows } = await db.query<{ id: string }>("select whatsapp_criar_rascunho_regua($1,$2,$3) id", [empresa, autor, config]);
    await db.query("update whatsapp_reguas_comerciais set status='ativa' where id=$1", [rows[0].id]);
    return rows[0].id;
  };
  const primeira = await criar();
  const segunda = await criar();
  for (const regua of [primeira, segunda]) {
    const { rows } = await db.query<{ total: number }>("select whatsapp_regua_captar($1,$2) total", [empresa, regua]);
    expect(rows[0].total).toBe(1);
  }
  const reservar = async (regua: string) => {
    const { rows } = await db.query<{ id: string }>(
      "update whatsapp_regua_destinatarios set status='processando',mensagem_id=gen_random_uuid() where regua_id=$1 returning id", [regua]);
    return db.query<{ ok: boolean }>(
      "select whatsapp_regua_reservar(d.mensagem_id,$1,$2,$3,$4,'template','Modelo','teste',d.id,1) ok from whatsapp_regua_destinatarios d where d.id=$5",
      [empresa, instancia, autor, numero, rows[0].id]);
  };
  expect((await reservar(primeira)).rows[0].ok).toBe(true);
  expect((await reservar(segunda)).rows[0].ok).toBe(false);
});

it("reconhece a resposta e o SAIR que a Meta entrega sem o nono dígito", async () => {
  const canonico = async (v: string) => (await db.query<{ n: string }>("select whatsapp_regua_numero($1) n", [v])).rows[0].n;
  expect(await canonico("(66) 9608-6030")).toBe("5566996086030");
  expect(await canonico("(66) 99608-6030")).toBe("5566996086030");
  expect(await canonico("(66) 3531-1234")).toBe("556635311234");
  expect(await canonico("+1 555 195 7924")).toBe("15551957924");
  await db.query("insert into whatsapp_mensagens(empresa_id,instancia_id,direcao,contato_numero,tipo,conteudo) values($1,$2,'enviada','5566996086030','text','Olá'),($1,$2,'recebida','556696086030','text','SAIR')", [empresa, instancia]);
  const conversas = await db.query<{ numero: string; ultima_recebida_em: Date | null }>("select numero,ultima_recebida_em from whatsapp_conversas where right(numero,4)='6030'");
  expect(conversas.rows).toHaveLength(1);
  expect(conversas.rows[0].numero).toBe("5566996086030");
  expect(conversas.rows[0].ultima_recebida_em).not.toBeNull();
  expect((await db.query("select 1 from whatsapp_descadastros where numero='5566996086030'")).rows).toHaveLength(1);
});
