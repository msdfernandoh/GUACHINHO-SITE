type ContextoMaster = {
  usuario: { perfil?: string | null } | null;
  vinculoAtivo?: { papel?: { codigo?: string | null } | null } | null;
};

/**
 * Master DESTA empresa: perfil master e papel administrativo no vínculo ativo.
 * `usuarios.perfil` é global; sozinho, abriria dados de outra empresa em que o
 * mesmo usuário tenha só um vínculo comum.
 */
export function ehMasterDaEmpresa(ctx: ContextoMaster): boolean {
  const papel = ctx.vinculoAtivo?.papel?.codigo;
  return ctx.usuario?.perfil === "master" && (papel === "admin_empresa" || papel === "super_admin");
}
