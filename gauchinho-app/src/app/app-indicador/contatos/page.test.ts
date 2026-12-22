import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

describe("Meus contatos do parceiro", () => {
  it("importa só para o próprio parceiro e mostra no funil apenas leads atribuídos a ele", () => {
    const actions = readFileSync(resolve(process.cwd(), "src/app/app-indicador/contatos/actions.ts"), "utf8");
    const page = readFileSync(resolve(process.cwd(), "src/app/app-indicador/contatos/page.tsx"), "utf8");
    expect(actions).toContain("usuarioId: usuario.id");
    expect(actions).not.toContain("upsertLeadPorTelefone");
    expect(page).toContain('.eq("indicador_id", indicador.id)');
    expect(page).toContain('.eq("usuario_id", usuario.id)');
    expect(page).toContain("Contato frio");
  });

  it("esconde o seletor de contatos sem suporte e orienta exportar VCF", () => {
    const ui = readFileSync(resolve(process.cwd(), "src/components/contatos/importar-contatos.tsx"), "utf8");
    expect(ui).toContain("{seletor && (");
    expect(ui).toContain('contacts.select(["name", "tel", "email"], { multiple: true })');
    expect(ui).toContain("Exportar");
  });
});
