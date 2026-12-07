import { describe, expect, it, vi } from "vitest";
import { extractText } from "unpdf";
vi.mock("@/app/erp/extrato-clientes/actions", () => ({
  carregarExtratoCliente: async () => ({
    cliente: { nome: "Cliente de teste" }, hoje: "2026-11-25", mes: "2026-11", historico: "12",
    cotas: Array.from({ length: 5 }, (_, i) => ({
      id: String(i), grupo: "1203", cota: String(i + 1), adesao: "2025-01-01",
      quantidade: 23, contratado: 100000, atual: 110000, valorizacao: 10000,
      percentual: 10, totalParcelas: 23000, projecao3: 146410, projecao5: 177156.1, taxa: 10, contemplada: false, reajustou: false,
      assembleias: [{ data: "2026-08-10", sorteadasAtivas: ["1006-00"], sorteadasCanceladas: ["0999-01"] }],
      sorteios: Array.from({ length: 12 }, (_, mes) => ({
        data: `2026-${String(mes + 1).padStart(2, "0")}-10`, pedra: mes === 7 ? 997 : 35, distancia: 35, percentual: 98.83,
      })),
    })),
  }),
}));
import { GET } from "@/app/api/erp/extrato-clientes/[id]/pdf/route";

describe("PDF consolidado do cliente", () => {
  it("gera um documento PDF com várias cotas e histórico paginado", async () => {
    const resposta = await GET(new Request("https://exemplo.test/api/erp/extrato-clientes/cliente/pdf"), {
      params: Promise.resolve({ id: "cliente" }),
    });
    expect(resposta.headers.get("content-disposition")).toContain("extrato-cliente-de-teste-2026-11.pdf");
    expect(resposta.headers.get("content-type")).toBe("application/pdf");
    const dados = Buffer.from(await resposta.arrayBuffer());
    expect(dados.subarray(0, 5).toString()).toBe("%PDF-");
    expect(dados.length).toBeGreaterThan(3000);
    const { text } = await extractText(new Uint8Array(dados), { mergePages: true });
    expect(text).toContain("Cotas sorteadas: 1006-00");
    expect(text).toContain("Canceladas: 0999-01");
    expect(text).toContain("Pedra do grupo: 997");
  });
});
