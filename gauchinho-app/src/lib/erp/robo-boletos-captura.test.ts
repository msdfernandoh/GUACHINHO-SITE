import { EventEmitter } from "node:events";
import { Readable } from "node:stream";
import { describe, expect, it } from "vitest";
import { capturarPdfBoleto } from "../../../../scripts/robo-boletos-captura.mjs";

function contexto() {
  const page = Object.assign(new EventEmitter(), {
    isClosed: () => false,
    locator: () => ({ innerText: async () => "Tela de pendências" }),
  });
  const rotas = new Map();
  const context = Object.assign(new EventEmitter(), {
    pages: () => [page],
    route: async (url, handler) => { rotas.set(url, handler); },
    unroute: async (url) => { rotas.delete(url); },
  });
  return { context, page, rotas };
}

describe("captura de boletos em popup temporário", () => {
  it("captura resposta PDF mesmo quando popup fecha antes da leitura do DOM", async () => {
    const { context, page } = contexto();
    const result = await capturarPdfBoleto({ page, context, timeoutMs: 20, emitir: async () => {
      context.emit("response", { headers: () => ({ "content-type": "application/pdf" }), body: async () => Buffer.from("%PDF-1.7 boleto") });
    } });
    expect(result.pdfBuffer.toString()).toBe("%PDF-1.7 boleto");
    expect(context.listenerCount("response")).toBe(0);
    expect(page.listenerCount("download")).toBe(0);
  });
  it("escuta download na nova aba antes de seu fechamento", async () => {
    const { context, page } = contexto();
    const popup = Object.assign(new EventEmitter(), { isClosed: () => true });
    const result = await capturarPdfBoleto({ page, context, timeoutMs: 20, emitir: async () => {
      context.emit("page", popup);
      popup.emit("download", { createReadStream: async () => Readable.from([Buffer.from("%PDF-1.7 download")]) });
    } });
    expect(result.pdfBuffer.toString()).toContain("download");
    expect(popup.listenerCount("download")).toBe(0);
  });
  it("mantém a captura ativa para um PDF que chega depois do retorno do clique", async () => {
    const { context, page } = contexto();
    const result = await capturarPdfBoleto({ page, context, timeoutMs: 100, emitir: async () => {
      setTimeout(() => context.emit("response", {
        headers: () => ({ "content-type": "application/pdf" }),
        body: async () => Buffer.from("%PDF-1.7 retorno lento"),
      }), 10);
    } });
    expect(result.pdfBuffer.toString()).toContain("retorno lento");
    expect(context.listenerCount("response")).toBe(0);
  });
  it("captura a impressão do Newcon antes de entregar a resposta ao visualizador", async () => {
    const { context, page, rotas } = contexto();
    const pdf = Buffer.from("%PDF-1.7 impressão");
    const resposta = {
      status: () => 200,
      headers: () => ({ "content-type": "application/pdf" }),
      body: async () => pdf,
      dispose: async () => {},
    };
    const result = await capturarPdfBoleto({ page, context, timeoutMs: 100, emitir: async () => {
      const [[url, handler]] = [...rotas];
      expect(url.test("https://nwcweb.randonconsorcios.com.br/CONCM/frmConCmImpressao.aspx?op=2")).toBe(true);
      expect(url.test("https://example.com/CONCM/frmConCmImpressao.aspx")).toBe(false);
      await handler({
        request: () => ({ method: () => "GET" }),
        fetch: async () => resposta,
        fulfill: async () => {},
      });
    } });
    expect(result.pdfBuffer).toEqual(pdf);
    expect(rotas.size).toBe(0);
  });

  it("rejeita HTML servido como PDF e não imprime a tela administrativa como boleto", async () => {
    const { context, page } = contexto();
    await expect(capturarPdfBoleto({ page, context, timeoutMs: 1, emitir: async () => {
      context.emit("response", { headers: () => ({ "content-type": "application/pdf" }), body: async () => Buffer.from("<html>login</html>") });
    } })).rejects.toThrow("não retornou PDF válido");
    expect(context.listenerCount("response")).toBe(0);
  });
});
