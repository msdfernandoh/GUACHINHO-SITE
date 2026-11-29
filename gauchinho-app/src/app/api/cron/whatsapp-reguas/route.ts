import { timingSafeEqual } from "node:crypto";
import { executarReguas } from "@/lib/whatsapp/operacao/regua-execucao";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function GET(request: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo) return Response.json({ erro: "CRON_SECRET indisponível." }, { status: 503 });
  const esperado = Buffer.from("Bearer " + segredo);
  const recebido = Buffer.from(request.headers.get("authorization") || "");
  if (recebido.length !== esperado.length || !timingSafeEqual(recebido, esperado)) {
    return Response.json({ erro: "Acesso negado." }, { status: 401 });
  }
  try {
    const resultado = await executarReguas();
    return Response.json(resultado, { status: resultado.falhas ? 500 : 200 });
  } catch {
    return Response.json({ erro: "Falha no processamento das réguas." }, { status: 500 });
  }
}
