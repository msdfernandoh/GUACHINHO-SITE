import { canAuthorizedAccessErpRoute, type ErpAccessId } from "@/lib/erp/erp-acesso";
import type { Contexto } from "./acesso";
import type { PublicoRegua } from "./regras";

export const origemErpRegua: Record<PublicoRegua, ErpAccessId> = {
  leads: "leads", contatos: "leads", boletos: "vendas", extratos: "extrato-clientes", contemplacoes: "assembleias",
};

export function podeConfigurarPublico(ctx: Contexto, publico: PublicoRegua) {
  return canAuthorizedAccessErpRoute(ctx.acesso.config, ctx.acesso.vinculo.erp_modulos_visiveis, origemErpRegua[publico], {
    papelCodigo: ctx.acesso.vinculo.papel?.codigo, permissoes: ctx.acesso.permissoes,
  });
}
