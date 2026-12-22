import "server-only";
import { createClient } from "@/lib/supabase/server";
import { requireErpRouteAccess } from "@/lib/erp/erp-acesso-server";
import { participantesDoExtrato, veTodosOsExtratos } from "@/lib/erp/extrato-cliente";

/** Acesso ao extrato: a gestão vê a carteira inteira; os demais, só as cotas em que são o consultor. */
export async function acessoExtrato() {
  const { empresaAtiva, usuario, vinculo } = await requireErpRouteAccess("extrato-clientes");
  const db = await createClient();
  const gestao = veTodosOsExtratos(vinculo.papel?.codigo);
  if (gestao) return { db, empresaId: empresaAtiva.id, gestao, participantes: participantesDoExtrato(true, []) };
  const proprios = await db.from("participantes_comerciais").select("id").eq("empresa_id", empresaAtiva.id).eq("usuario_id", usuario.id);
  if (proprios.error) throw new Error("Não foi possível conferir a sua carteira.");
  return { db, empresaId: empresaAtiva.id, gestao, participantes: participantesDoExtrato(false, proprios.data.map((p) => p.id)) };
}
