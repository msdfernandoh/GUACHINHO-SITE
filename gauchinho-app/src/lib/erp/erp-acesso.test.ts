import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ERP_ACCESS_ITEMS,
  canAccessErpRoute,
  canAuthorizedAccessErpRoute,
  resolveAuthorizedErpUserAccess,
  resolveErpLandingHref,
  resolveErpUserAccess,
} from "./erp-acesso";

const config = {
  habilitado: true,
  modulos: ["painel", "leads", "financeiro", "usuarios"] as const,
};

describe("acesso individual ao ERP", () => {
  it("abre o painel quando ele está autorizado", () => {
    expect(resolveErpLandingHref(["leads", "painel"])).toBe("/erp");
  });

  it("abre o primeiro módulo autorizado quando o painel não foi atribuído", () => {
    expect(resolveErpLandingHref(["propostas", "leads"])).toBe("/erp/leads");
  });

  it("não cria destino para usuário sem acesso efetivo ao ERP", () => {
    expect(resolveErpLandingHref([])).toBeNull();
  });

  it("null preserva todos os menus habilitados para a empresa", () => {
    expect(resolveErpUserAccess(config, null)).toContain("contas-pagar");
    expect(resolveErpUserAccess(config, null)).toContain("usuarios");
  });

  it("array vazio bloqueia todos os menus e URLs", () => {
    expect(resolveErpUserAccess(config, [])).toEqual([]);
    expect(canAccessErpRoute(config, [], "contas-pagar")).toBe(false);
  });

  it("permite somente os menus selecionados e válidos no tenant", () => {
    expect(resolveErpUserAccess(config, ["painel", "contas-pagar", "grupos", "invalido"])).toEqual([
      "painel",
      "contas-pagar",
    ]);
  });
});

describe("matriz canônica de papel e permissões do ERP", () => {
  it("não deixa parceiros herdarem todos os módulos quando o vínculo é nulo", () => {
    expect(
      resolveAuthorizedErpUserAccess(config, null, {
        papelCodigo: "parceiro_comercial",
        permissoes: ["acessar_area_parceiro"],
      }),
    ).toEqual([]);
    expect(
      resolveAuthorizedErpUserAccess(config, null, {
        papelCodigo: "parceiro_imobiliaria",
        permissoes: ["gerenciar_leads"],
      }),
    ).toEqual([]);
  });

  it("mantém admin e superadmin limitados pelos módulos atribuídos", () => {
    expect(
      resolveAuthorizedErpUserAccess(config, ["painel", "financeiro"], {
        papelCodigo: "admin_empresa",
        permissoes: [],
      }),
    ).toEqual(["painel", "financeiro"]);
  });

  it("consultor acessa operação comercial e não acessa financeiro", () => {
    const consultantConfig = {
      habilitado: true,
      modulos: ["painel", "leads", "propostas", "comissoes", "financeiro"] as const,
    };
    const authorization = {
      papelCodigo: "consultor",
      permissoes: ["gerenciar_leads", "gerenciar_propostas"],
    };
    expect(canAuthorizedAccessErpRoute(consultantConfig, null, "leads", authorization)).toBe(true);
    expect(canAuthorizedAccessErpRoute(consultantConfig, null, "minhas-comissoes", authorization)).toBe(true);
    expect(canAuthorizedAccessErpRoute(consultantConfig, null, "financeiro", authorization)).toBe(false);
    expect(canAuthorizedAccessErpRoute(consultantConfig, null, "contas-pagar", authorization)).toBe(false);
  });

  it("gestor usa as permissões canônicas sem receber gestão de usuários", () => {
    const authorization = {
      papelCodigo: "gestor",
      permissoes: ["gerenciar_financeiro", "acessar_relatorios"],
    };
    expect(canAuthorizedAccessErpRoute(config, null, "financeiro", authorization)).toBe(true);
    expect(canAuthorizedAccessErpRoute(config, null, "relatorios", authorization)).toBe(false);
    expect(canAuthorizedAccessErpRoute(config, null, "usuarios", authorization)).toBe(false);
  });

  it("não exibe a gestão de consultores sem a permissão de participantes", () => {
    const teamConfig = {
      habilitado: true,
      modulos: ["usuarios", "comissoes"] as const,
    };
    expect(
      canAuthorizedAccessErpRoute(teamConfig, null, "consultores", {
        papelCodigo: "gestor",
        permissoes: ["gerenciar_comissoes"],
      }),
    ).toBe(false);
    expect(
      canAuthorizedAccessErpRoute(teamConfig, null, "consultores", {
        papelCodigo: "gestor",
        permissoes: ["gerenciar_participantes"],
      }),
    ).toBe(true);
  });

  it("visualizador fica somente nas áreas cobertas pela permissão de leitura", () => {
    const readConfig = {
      habilitado: true,
      modulos: ["painel", "relatorios", "metas", "financeiro"] as const,
    };
    expect(
      resolveAuthorizedErpUserAccess(readConfig, null, {
        papelCodigo: "visualizador",
        permissoes: ["acessar_relatorios"],
      }),
    ).toEqual(["painel", "relatorios", "metas"]);
  });
});

it("aceita no banco todos os menus exibidos no formulário de usuários", () => {
  const migration = readFileSync(resolve(process.cwd(), "../supabase/migrations/20261130213820_aceitar_extrato_clientes_acessos_erp.sql"), "utf8");
  const ids = Array.from(migration.matchAll(/'([a-z-]+)'/g), ([, id]) => id).sort();
  expect(ids).toEqual(ERP_ACCESS_ITEMS.map(({ id }) => id).sort());
});

it("autoriza os três menus selecionados para um admin de empresa", () => {
  const tenant = { habilitado: true, modulos: ["vendas", "financeiro", "whatsapp"] } as const;
  const selecionados = ["extrato-clientes", "whatsapp", "conta-corrente-socios"];
  expect(resolveAuthorizedErpUserAccess(
    { ...tenant, modulos: [...tenant.modulos] }, selecionados, { papelCodigo: "admin_empresa" },
  ).sort()).toEqual(selecionados.sort());
});
