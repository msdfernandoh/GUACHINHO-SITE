import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/automacoes/robos/[id]/executar/route";
import { mesAtualEmCuiaba } from "@/lib/erp/minhas-comissoes-vendas";

const mocks = vi.hoisted(() => ({
  banco: vi.fn(),
  empresa: vi.fn(),
}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from: mocks.banco }) }));
vi.mock("@/lib/auth/get-usuario", () => ({ getUsuarioNegocio: async () => ({ id: "operador", perfil: "srd" }) }));
vi.mock("@/lib/auth/permissions", () => ({ isMaster: () => false }));
vi.mock("@/lib/auth/is-superadmin", () => ({ isPlatformSuperadmin: async () => false }));
vi.mock("@/lib/tenant/context", () => ({ getCurrentTenantContext: mocks.empresa }));
vi.mock("@/lib/automacoes/robos/roboConfigService", () => ({
  obterRoboConfigPorId: async () => ({
    ativo: true, empresa_id: "dona-do-robo",
    configuracao_tarefas: { empresa_dados_id: "carteira", tipo_rotina: "FRANQUIA_DOWNLOAD_BOLETOS" },
  }),
}));

const cota = "aabbccdd-1111-4111-a111-aabbccdd1122";
const outraCota = "aabbccdd-1111-4111-a111-aabbccdd1133";
const competencia = mesAtualEmCuiaba();

function fila(ativas: object[]) {
  const insert = vi.fn((dados: object) => ({
    select: () => ({ single: async () => ({ data: { ...dados, id: "nova" }, error: null }) }),
  }));
  const update = vi.fn();
  const consulta = {
    select: () => consulta, eq: () => consulta, in: () => consulta,
    order: async () => ({ data: ativas, error: null }),
    insert, update,
  };
  mocks.banco.mockReturnValue(consulta);
  return { insert, update };
}

function buscar(body: object) {
  const request = new NextRequest("http://localhost/api/automacoes/robos/robo/executar", {
    method: "POST", body: JSON.stringify(body),
  });
  return POST(request, { params: Promise.resolve({ id: "robo" }) });
}

describe("fila de busca de boletos pendentes", () => {
  beforeEach(() => {
    mocks.banco.mockReset();
    mocks.empresa.mockResolvedValue({ empresaAtiva: { id: "carteira" } });
  });

  it("enfileira o lote sem cancelar outra busca e preserva os PDFs existentes", async () => {
    const { insert, update } = fila([{ id: "em-andamento", status: "PROCESSANDO", iniciado_em: new Date().toISOString() }]);
    const resposta = await buscar({ competenciaBoleto: competencia, cotasAlvoIds: [cota, outraCota], forcarReexecucao: true });
    expect(resposta.status).toBe(202);
    expect(update).not.toHaveBeenCalled();
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({
      status: "PENDENTE",
      detalhes: expect.objectContaining({
        cotas_alvo_ids: [cota, outraCota],
        parametros: expect.objectContaining({
          forcarReexecucao: false, competencia_boleto_esperada: competencia, reprocessar_boletos_existentes: false,
        }),
      }),
    }));
  });

  it("reaproveita a busca já enfileirada para as mesmas cotas, mesmo após quinze minutos", async () => {
    const { insert, update } = fila([{
      id: "aguardando", status: "PENDENTE", iniciado_em: new Date(Date.now() - 30 * 60_000).toISOString(),
      detalhes: { cotas_alvo_ids: [cota], parametros: { competencia_boleto_esperada: competencia } },
    }]);
    const resposta = await buscar({ competenciaBoleto: competencia, cotasAlvoIds: [cota] });
    expect(resposta.status).toBe(202);
    expect((await resposta.json()).execucao.id).toBe("aguardando");
    expect(insert).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it("recusa carteira de outra empresa e competência histórica", async () => {
    mocks.empresa.mockResolvedValueOnce({ empresaAtiva: { id: "outra-empresa" } });
    expect((await buscar({ competenciaBoleto: competencia, cotasAlvoIds: [cota] })).status).toBe(404);
    expect((await buscar({ competenciaBoleto: "2020-01", cotasAlvoIds: [cota] })).status).toBe(409);
    expect(mocks.banco).not.toHaveBeenCalled();
  });
});
