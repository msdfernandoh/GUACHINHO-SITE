import Link from "next/link";
import { getCurrentErpAccess } from "@/lib/erp/erp-acesso-server";
import { origemErpRegua } from "@/lib/whatsapp/operacao/regua-acesso";
import type { PublicoRegua } from "@/lib/whatsapp/operacao/regras";

export async function AtalhoReguaWhatsapp({ publico }: { publico: PublicoRegua }) {
  const acesso = await getCurrentErpAccess();
  const gestor = ["admin_empresa", "super_admin"].includes(acesso.vinculo?.papel?.codigo || "") ||
    acesso.permissoes.has("gerenciar_usuarios");
  const proprios = acesso.vinculo?.leads_apenas_proprios ?? acesso.usuario?.leads_apenas_proprios;
  if (!gestor || proprios || !acesso.allowedAccess.includes("whatsapp") ||
      !acesso.allowedAccess.includes(origemErpRegua[publico])) return null;
  return <Link href={"/erp/whatsapp/atendimento/reguas?publico=" + publico}
    className="inline-flex rounded-lg border px-3 py-2 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
    Régua de disparo WhatsApp
  </Link>;
}
