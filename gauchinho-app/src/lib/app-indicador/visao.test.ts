import { beforeEach, describe, expect, it, vi } from "vitest";
const m = vi.hoisted(() => ({ ctx: vi.fn(), equipe: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("404"); } }));
vi.mock("@/lib/tenant/context", () => ({ getCurrentTenantContext: m.ctx }));
vi.mock("@/lib/contatos/parceiros", () => ({ listarEquipeComercial: m.equipe }));
import { hrefVisao, resolverVisaoApp } from "./visao";

const ctx = (perfil: string, codigo = "admin_empresa") => ({ empresaAtiva: { id: "emp" }, usuario: { id: "eu", perfil }, vinculoAtivo: { papel: { codigo } } });
describe("modo visualizador do app", () => {
  beforeEach(() => { vi.clearAllMocks(); m.equipe.mockResolvedValue([{ participanteId: "p1", usuarioId: "u1", nome: "Ana", ativo: true }, { participanteId: "p2", usuarioId: "u2", nome: "Beto", ativo: false }]); });
  it("sem parâmetro usa a própria sessão", async () => { m.ctx.mockResolvedValue(ctx("parceiro", "consultor")); expect(await resolverVisaoApp()).toMatchObject({ usuario: { id: "eu" }, visualizando: null }); });
  it("master abre a pessoa da própria empresa", async () => { m.ctx.mockResolvedValue(ctx("master")); expect(await resolverVisaoApp(Promise.resolve({ visualizar: "p1" }))).toMatchObject({ usuario: { id: "u1" }, visualizando: { participanteId: "p1" } }); expect(m.equipe).toHaveBeenCalledWith("emp"); });
  it.each([["parceiro", "consultor"], ["srd", "consultor"], ["master", "consultor"]])("nega %s/%s sem consultar a equipe", async (perfil, papel) => { m.ctx.mockResolvedValue(ctx(perfil, papel)); await expect(resolverVisaoApp(Promise.resolve({ visualizar: "p1" }))).rejects.toThrow("404"); expect(m.equipe).not.toHaveBeenCalled(); });
  it("nega inativo, desconhecido e parâmetro vazio", async () => { m.ctx.mockResolvedValue(ctx("master")); for (const v of ["p2", "outra", ""]) await expect(resolverVisaoApp(Promise.resolve({ visualizar: v }))).rejects.toThrow("404"); });
  it("preserva o modo nos links", () => { expect(hrefVisao("/x?page=2", { participanteId: "p1" })).toBe("/x?page=2&visualizar=p1"); expect(hrefVisao("/x", null)).toBe("/x"); });
});
