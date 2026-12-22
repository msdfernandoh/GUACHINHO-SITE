import { carregarExtratoCliente } from "@/app/erp/extrato-clientes/actions";
import { gerarPdfExtrato } from "@/lib/erp/extrato-cliente-documento";
import { nomeArquivoExtrato } from "@/lib/erp/extrato-cliente";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(request.url);
  const dados = await carregarExtratoCliente(id, url.searchParams.get("historico") ?? "todos", url.searchParams.get("mes") ?? "");
  if (!dados.cotas.length) return new Response("Este cliente não tem cota ativa para o extrato.", { status: 404 });
  const pdf = await gerarPdfExtrato(dados);
  return new Response(new Uint8Array(pdf), { headers: {
    "Content-Type": "application/pdf", "Cache-Control": "private, no-store",
    "Content-Disposition": `${url.searchParams.get("baixar") === "1" ? "attachment" : "inline"}; filename="${nomeArquivoExtrato(dados.cliente.nome, dados.mes)}"`,
  } });
}
