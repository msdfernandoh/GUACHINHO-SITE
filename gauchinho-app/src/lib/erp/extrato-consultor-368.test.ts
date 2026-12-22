import fs from "node:fs";
import { expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { cotaDoConsultor, participantesDoExtrato, veTodosOsExtratos } from "./extrato-cliente";

const id = (n: number) => `00000000-0000-0000-0000-00000000000${n}`;
const EMP = id(9), ANA = id(1), BIA = id(2);

it("só a gestão vê todos e o consultor não troca de carteira pela URL", () => {
  for (const papel of ["super_admin", "admin_empresa", "gestor"]) expect(veTodosOsExtratos(papel)).toBe(true);
  for (const papel of ["consultor", "visualizador", undefined]) expect(veTodosOsExtratos(papel)).toBe(false);
  expect(participantesDoExtrato(true, [])).toBeNull();
  expect(participantesDoExtrato(true, [], BIA)).toEqual([BIA]);
  expect(participantesDoExtrato(false, [ANA], BIA)).toEqual([ANA]);
  expect(participantesDoExtrato(false, [])).toEqual([]);
});

it("usa o consultor da cota, depois o da venda, depois o do cliente", () => {
  const de = (valor: string | null) => ({ participante_comercial_id: valor });
  expect(cotaDoConsultor(de(BIA), de(ANA), de(ANA), [ANA])).toBe(false);
  expect(cotaDoConsultor(de(null), de(ANA), de(BIA), [ANA])).toBe(true);
  expect(cotaDoConsultor(de(null), null, de(ANA), [ANA])).toBe(true);
  expect(cotaDoConsultor(de(null), null, de(null), [])).toBe(false);
  expect(cotaDoConsultor(de(null), null, de(null), null)).toBe(true);
});

it("lista a carteira do consultor no banco", async () => {
  const pg = new PGlite();
  await pg.exec(`create role anon; create role authenticated; create function can_read_tenant_internal(uuid) returns boolean language sql as 'select true';
  create table clientes(id uuid,empresa_id uuid,nome text,participante_comercial_id uuid); create table vendas(id uuid,empresa_id uuid,cliente_id uuid,status text,data_venda date,participante_comercial_id uuid);
  create table cotas_definitivas(id uuid,empresa_id uuid,venda_id uuid,grupo_id uuid,numero_grupo text,numero_cota text,status text,contemplada boolean,snapshot_cota jsonb,data_adesao_newcon date,participante_comercial_id uuid);
  insert into clientes values('${id(3)}','${EMP}','Da cota','${ANA}'),('${id(4)}','${EMP}','Da venda','${BIA}'),('${id(5)}','${EMP}','Do cliente','${BIA}');
  insert into vendas values('${id(3)}','${EMP}','${id(3)}','confirmada','2025-01-01','${ANA}'),('${id(4)}','${EMP}','${id(4)}','confirmada','2025-01-01','${ANA}'),('${id(5)}','${EMP}','${id(5)}','confirmada','2025-01-01',null);
  insert into cotas_definitivas(id,empresa_id,venda_id,grupo_id,numero_grupo,numero_cota,status,participante_comercial_id)
  select id,empresa_id,id,'${id(8)}','1000',right(id::text,1),'ativa',case when id='${id(3)}' then '${BIA}'::uuid end from vendas;`);
  await pg.exec(fs.readFileSync("../supabase/migrations/368_extrato_por_consultor.sql", "utf8"));
  const nomes = async (p: string[] | null) => (await pg.query<{ r: { clientes: { nome: string }[] } }>("select rpc_listar_extratos_consultor($1,$2::uuid[]) r", [EMP, p])).rows[0].r.clientes.map((c) => c.nome);
  expect(await nomes(null)).toEqual(["Da cota", "Da venda", "Do cliente"]);
  expect(await nomes([ANA])).toEqual(["Da venda"]);
  expect(await nomes([BIA])).toEqual(["Da cota", "Do cliente"]);
  expect(await nomes([])).toEqual([]);
  const totais = await pg.query<{ id: string; clientes: number }>("select id,clientes::int from rpc_consultores_extratos($1) order by id", [EMP]);
  expect(totais.rows).toEqual([{ id: ANA, clientes: 1 }, { id: BIA, clientes: 2 }]);
}, 30000);
