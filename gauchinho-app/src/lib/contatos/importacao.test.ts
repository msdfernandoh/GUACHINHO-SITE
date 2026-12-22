import { describe, expect, it } from "vitest";
import {
  consolidarContatos,
  contatosDoSeletor,
  dividirEmLotes,
  parseArquivoContatos,
  parseCsv,
  parseVcf,
  suportaSeletorContatos,
} from "./importacao";

describe("importação de contatos frios", () => {
  it("lê CSV com ponto e vírgula, BOM e cabeçalhos em português", () => {
    const csv = "\uFEFFNome;Telefone;E-mail;Empresa\nAna;(66) 99999-1111;ana@x.com;Loja\n\nBeto;66 98888-2222;;";
    expect(parseCsv(csv)).toEqual([
      { nome: "Ana", telefone: "(66) 99999-1111", email: "ana@x.com", empresa: "Loja", profissao: "" },
      { nome: "Beto", telefone: "66 98888-2222", email: "", empresa: "", profissao: "" },
    ]);
  });

  it("lê VCF com linhas dobradas e item.TEL", () => {
    const vcf = "BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Carla\r\n Souza\r\nitem1.TEL;type=CELL:+55 66 97777-3333\r\nORG:Imob;\r\nEND:VCARD\r\nBEGIN:VCARD\r\nFN:Sem fone\r\nEND:VCARD";
    expect(parseVcf(vcf)).toEqual([{ nome: "CarlaSouza", telefone: "+55 66 97777-3333", email: "", empresa: "Imob", profissao: "" }]);
    expect(parseArquivoContatos("agenda.VCF", vcf)).toHaveLength(1);
  });

  it("consolida telefones repetidos (com e sem 55) e descarta inválidos", () => {
    const { contatos, duplicados } = consolidarContatos([
      { nome: "", telefone: "66999991111" },
      { nome: "Ana Completa", telefone: "+55 (66) 99999-1111", email: "ana@x.com" },
      { nome: "Curto", telefone: "1234" },
    ]);
    expect(duplicados).toBe(1);
    expect(contatos).toEqual([{ nome: "Ana Completa", telefone: "+55 (66) 99999-1111", email: "ana@x.com", telefone_normalizado: "66999991111" }]);
  });

  it("converte a seleção do Contact Picker usando o primeiro telefone válido", () => {
    expect(contatosDoSeletor([
      { name: ["Dani"], tel: ["123", "66 96666-4444"], email: [] },
      { name: ["Sem telefone"], tel: [] },
    ])).toEqual([{ nome: "Dani", telefone: "66 96666-4444", email: "" }]);
  });

  it("detecta suporte ao seletor só quando navigator.contacts.select existe", () => {
    expect(suportaSeletorContatos({ contacts: { select: async () => [] } })).toBe(true);
    expect(suportaSeletorContatos({})).toBe(false);
    expect(suportaSeletorContatos(undefined)).toBe(false);
  });

  it("divide em lotes de 500 para respeitar o limite das server actions", () => {
    expect(dividirEmLotes(Array.from({ length: 1201 }, (_, i) => i)).map((l) => l.length)).toEqual([500, 500, 201]);
  });
});
