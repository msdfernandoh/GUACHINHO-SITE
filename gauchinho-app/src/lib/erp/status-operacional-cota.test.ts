import { beforeEach, describe, expect, it, vi } from "vitest";
import { registrarStatusOperacionalCota } from "./status-operacional-cota";

const mocks = vi.hoisted(() => ({ from: vi.fn(), resultados: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from: mocks.from }) }));
vi.mock("@/lib/erp/assembleias-resumo", () => ({ carregarResultados: mocks.resultados }));

const entrada = {
  empresaId: "empresa", usuarioId: "operador", cotaId: "cota", status: "contemplada", tela: "Lances e Estratégias",
} as const;

function banco(versao?: string) {
  const update = vi.fn();
  const cota = {
    select: () => cota, eq: () => cota, update,
    maybeSingle: async () => ({ data: {
      status: "ativa", contemplada: false, grupo_id: "grupo", numero_cota: "1997",
      snapshot_cota: { versao }, valor_credito: 87418.16,
    }, error: null }),
  };
  const gravacao = {
    select: () => gravacao, eq: () => gravacao,
    maybeSingle: async () => ({ data: { status: "contemplada", contemplada: true }, error: null }),
  };
  const estrategia = {
    select: () => estrategia, eq: () => estrategia,
    maybeSingle: async () => ({ data: null, error: null }),
  };
  update.mockReturnValue(gravacao);
  mocks.from.mockImplementation(tabela => tabela === "cotas_definitivas" ? cota : estrategia);
  return update;
}

describe("marcação operacional de contemplação", () => {
  beforeEach(() => vi.resetAllMocks());

  it("grava os campos exigidos com o resultado oficial da versão da cota", async () => {
    const update = banco("00");
    mocks.resultados.mockResolvedValue([{ assembleia_data: "2026-10-15", cotas: [
      { cota: "1997-00", modalidade: "LANCE_LIVRE", situacao_cota: "ATIVA" },
      { cota: "1997-01", modalidade: "SORTEIO", situacao_cota: "ATIVA" },
    ] }]);
    await registrarStatusOperacionalCota(entrada);
    expect(update).toHaveBeenCalledWith({
      status: "contemplada", contemplada: true, data_contemplacao: "2026-10-15",
      tipo_contemplacao: "LANCE_LIVRE", valor_credito_contemplacao: 87418.16,
    });
  });

  it("recusa a ficha sem versão antes de alterar a cota", async () => {
    const update = banco();
    await expect(registrarStatusOperacionalCota(entrada)).rejects.toThrow("data e versão únicas");
    expect(update).not.toHaveBeenCalled();
  });
});
