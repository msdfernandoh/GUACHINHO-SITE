import { carregarExtratoCliente } from "@/app/erp/extrato-clientes/actions";
import { gerarPdfExtrato } from "@/lib/erp/extrato-cliente-documento";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(request.url);
  const dados = await carregarExtratoCliente(id, url.searchParams.get("historico") ?? "12", url.searchParams.get("mes") ?? "");
  const pdf = await gerarPdfExtrato(dados);
  return new Response(new Uint8Array(pdf), { headers: {
    "Content-Type": "application/pdf", "Cache-Control": "private, no-store",
    "Content-Disposition": `${url.searchParams.get("baixar") === "1" ? "attachment" : "inline"}; filename="extrato-cliente.pdf"`,
  } });
}
