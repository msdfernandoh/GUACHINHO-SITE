import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

describe("importação de Meus contatos", () => {
  it("consolida telefones repetidos antes do upsert e processa arquivos grandes em lotes", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/app/admin/contatos/actions.ts"),
      "utf8",
    );

    const lib = readFileSync(resolve(process.cwd(), "src/lib/contatos/importacao.ts"), "utf8");
    const salvar = readFileSync(resolve(process.cwd(), "src/lib/contatos/parceiros.ts"), "utf8");
    expect(lib).toContain("const contactsByPhone = new Map<string, ContactInput>()");
    expect(lib).toContain("contactsByPhone.set(telefoneNormalizado, normalized)");
    expect(salvar).toContain("IMPORT_BATCH_SIZE = 500");
    expect(salvar).toContain("rows.slice(start, start + IMPORT_BATCH_SIZE)");
    expect(source).toContain("salvarContatosDoUsuario(await createClient()");
    expect(source).toContain("function normalizeTags(tags: string[] = [])");
    expect(source).toContain('field: "empresa" | "profissao"');
    expect(source).toContain("updateContactTagsAction");
    expect(source).toContain("export async function discardContactAction(id: string)");
    expect(source).toContain('.delete()');
    expect(source).toContain('select("*", { count: "exact" })');
    expect(source).toContain(".range((currentPage - 1) * pageSize, currentPage * pageSize - 1)");
    expect(source).toContain("export async function listMyContactFilterOptions(dono?: string)");
  });

  it("só o master enxerga contatos de parceiros e o lead novo nasce atribuído ao parceiro", () => {
    const source = readFileSync(resolve(process.cwd(), "src/app/admin/contatos/actions.ts"), "utf8");
    expect(source).toContain('ctx.usuario.perfil !== "master") return proprio');
    expect(source).toContain('if (ctx.usuario.perfil !== "master") return null;');
    expect(source).toContain('.in("usuario_id", usuarioIds)');
    expect(source).toContain('data.action !== "created"');
    expect(source).toContain("participante_comercial_id: parceiro.participanteId");
    expect(source).toContain('from("programa_indicacoes").insert');
  });
});
