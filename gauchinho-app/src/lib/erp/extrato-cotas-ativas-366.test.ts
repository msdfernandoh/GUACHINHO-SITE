import fs from "node:fs";
import { expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";

const EMP = "7170f38e-15dd-4b19-8588-51e9a9cf0d4c";
const RET = ["74603d5b-546a-4586-9912-fc20379f4515", "a331a105-287d-433a-857c-267ab1a569bd"];

it("lista só cotas ativas e devolve as de lance não pago", async () => {
  const pg = new PGlite(), id = (n: number) => `00000000-0000-0000-0000-00000000000${n}`;
  await pg.exec(`create role anon; create role authenticated; create function can_read_tenant_internal(uuid) returns boolean language sql as 'select true';
  create table clientes(id uuid,empresa_id uuid,nome text); create table vendas(id uuid,empresa_id uuid,cliente_id uuid,status text,data_venda date);
  create table cotas_definitivas(id uuid,empresa_id uuid,venda_id uuid,grupo_id uuid,numero_grupo text,numero_cota text,status text,contemplada boolean,data_contemplacao date,valor_credito_contemplacao numeric,tipo_contemplacao text,observacao_contemplacao text,contemplacao_atualizada_em timestamptz,updated_at timestamptz,snapshot_cota jsonb,data_adesao_newcon date);
  create table cota_contemplacoes(id uuid,cota_definitiva_id uuid);
  create table cota_contemplacao_recusas(empresa_id uuid,grupo_id uuid,numero_cota text,assembleia_data date,modalidade text,cota_definitiva_id uuid,snapshot_cota jsonb);
  insert into clientes values('${id(1)}','${EMP}','Joabis'),('${id(2)}','${EMP}','Pedro'),('${id(3)}','${EMP}','Contemplado');
  insert into vendas select id,empresa_id,id,'confirmada','2025-01-01' from clientes;
  insert into cotas_definitivas(id,empresa_id,venda_id,grupo_id,numero_grupo,numero_cota,status,contemplada,data_contemplacao,tipo_contemplacao) values
  ('${RET[0]}','${EMP}','${id(1)}','${id(9)}','1253','0652','contemplada',true,'2026-11-12','LANCE'),('${RET[1]}','${EMP}','${id(2)}','${id(9)}','1253','0654','contemplada',true,'2026-11-12','LANCE'),('${id(4)}','${EMP}','${id(3)}','${id(9)}','1253','0001','contemplada',true,'2026-11-12','LANCE'),('${id(5)}','${EMP}','${id(3)}','${id(9)}','1253','0001','ativa',false,null,null);`);
  await pg.exec(fs.readFileSync("../supabase/migrations/366_extrato_somente_cotas_ativas.sql", "utf8"));
  const lista = async () => (await pg.query<{ r: { total: number; ids: string[] } }>(`select rpc_listar_extratos_clientes('${EMP}') r`)).rows[0].r;
  expect((await lista()).total).toBe(0);
  const sql = fs.readFileSync("../supabase/maintenance/366_recusa_lance_joabis_pedro.sql", "utf8");
  await pg.exec(sql);
  const l = await lista(); expect(l.total).toBe(2); expect(l.ids).toHaveLength(2);
  expect((await pg.query<{ numero_cota: string }>("select numero_cota from cota_contemplacao_recusas order by 1")).rows.map((r) => r.numero_cota)).toEqual(["652", "654"]);
  await expect(pg.exec(sql)).rejects.toThrow("Esperadas 2");
});
