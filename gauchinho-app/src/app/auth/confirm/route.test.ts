import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";
import { GET } from "./route";

const mocks = vi.hoisted(() => ({ verifyOtp: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { verifyOtp: mocks.verifyOtp } }),
}));

beforeEach(() => vi.clearAllMocks());

function pedidoRecuperacao(host: string, token?: string) {
  const url = new URL("/auth/confirm", host);
  url.searchParams.set("next", "/definir-senha?next=/app-indicador");
  if (token) {
    url.searchParams.set("token_hash", token);
    url.searchParams.set("type", "recovery");
  }
  return new NextRequest(url);
}

it.each(["https://www.gauchinhoconsorcios.com.br", "https://raconsinop.com.br"])(
  "volta para a definição de senha do painel no domínio %s",
  async (host) => {
    mocks.verifyOtp.mockResolvedValueOnce({ error: null });
    const resposta = await GET(pedidoRecuperacao(host, "token-de-teste"));
    const destino = new URL(resposta.headers.get("location")!);
    expect(destino.origin).toBe(host);
    expect(destino.pathname).toBe("/definir-senha");
    expect(destino.searchParams.get("next")).toBe("/app-indicador");
    expect(destino.searchParams.has("token_hash")).toBe(false);
  },
);

it("volta ao login de parceiros quando falta um token válido", async () => {
  const resposta = await GET(pedidoRecuperacao("https://raconsinop.com.br"));
  expect(new URL(resposta.headers.get("location")!).pathname).toBe("/app-indicador/login");
});
