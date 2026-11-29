import { describe, expect, it } from "vitest";
import { janelaAberta, leadElegivel, numeroSchema, podeVerConversa, prepararModelo } from "./regras";

describe("atendimento e régua comercial", () => {
  it("não permite que um gestor acesse conversa de outra empresa", () => {
    const conversa = { empresa_id: "outra", instancia_id: "i", responsavel_id: null, fila_id: "f" };
    expect(podeVerConversa(conversa, {
      empresa: "empresa", usuario: "u", gestor: true, proprios: false, instancias: ["i"], filas: ["f"],
    })).toBe(false);
  });

  it("limita atendentes de carteira própria às conversas atribuídas", () => {
    const escopo = { empresa: "e", usuario: "u", gestor: false, proprios: true, instancias: ["i"], filas: ["f"] };
    const conversa = { empresa_id: "e", instancia_id: "i", responsavel_id: null, fila_id: "f" };
    expect(podeVerConversa(conversa, escopo)).toBe(false);
    expect(podeVerConversa({ ...conversa, responsavel_id: "u" }, escopo)).toBe(true);
  });

  it("usa o horário de Cuiabá e exclui o minuto de fechamento", () => {
    const regua = { dias: [1], hora_inicio: "09:00", hora_fim: "18:00" };
    expect(janelaAberta(regua, new Date("2026-11-30T13:00:00Z"))).toBe(true);
    expect(janelaAberta(regua, new Date("2026-11-30T22:00:00Z"))).toBe(false);
    expect(janelaAberta(regua, new Date("2026-11-29T13:00:00Z"))).toBe(false);
  });

  it("exclui um lead encerrado mesmo que ainda esteja na etapa da régua", () => {
    const regra = { empresa_id: "e", etapa_crm_id: "a", responsavel_id: "u", origem: "site" };
    const lead = { id: "l", empresa_id: "e", etapa_id: "a", srd_responsavel_id: "u", origem: "site",
      nome: "Pessoa de teste", whatsapp: "5566000000000", status: "Novo", fechado: false, perdido_at: null };
    expect(leadElegivel(regra, lead)).toBe(true);
    expect(leadElegivel(regra, { ...lead, fechado: true })).toBe(false);
    expect(leadElegivel(regra, { ...lead, origem: "evento" })).toBe(false);
  });

  it("recusa variável de modelo sem valor", () => {
    const modelo = [{ type: "BODY", text: "Olá {{1}}" }];
    expect(() => prepararModelo(modelo, { "body.1": "nome" }, {})).toThrow("Preencha a variável");
    expect(prepararModelo(modelo, { "body.1": "nome" }, { nome: "Pessoa" }))
      .toEqual([{ type: "body", parameters: [{ type: "text", text: "Pessoa" }] }]);
  });

  it("exige o tipo de cabeçalho aprovado para enviar mídia e mantém as variáveis do corpo", () => {
    const componentes = [{ type: "HEADER", format: "DOCUMENT" }, { type: "BODY", text: "Olá {{1}}" }];
    const mapa = { "body.1": "nome" };
    expect(() => prepararModelo(componentes, mapa, { nome: "Ana" })).toThrow(/incompatível/);
    expect(() => prepararModelo(componentes, mapa, { nome: "Ana" }, { tipo: "image", id: "12345" })).toThrow(/incompatível/);
    expect(prepararModelo(componentes, mapa, { nome: "Ana" }, { tipo: "document", id: "12345", nome: "boleto.pdf" })).toEqual([
      { type: "header", parameters: [{ type: "document", document: { id: "12345", filename: "boleto.pdf" } }] },
      { type: "body", parameters: [{ type: "text", text: "Ana" }] },
    ]);
  });

  it("preserva DDI explícito e completa números nacionais", () => {
    expect(numeroSchema.parse("+1 212 555 0100")).toBe("12125550100");
    expect(numeroSchema.parse("(66) 99999-1234")).toBe("5566999991234");
  });
});
