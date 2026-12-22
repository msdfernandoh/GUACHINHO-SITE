import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { isPlatformSuperadmin } from "@/lib/auth/is-superadmin";
import { validarCpf } from "@/lib/contratacoes-online/validacao";
import { resolveIndicadorAppSession } from "./indicador-app-session";

// Invocado apenas após autorização do gestor no tenant.
// `cpfInicial`: a senha de primeiro acesso é o CPF e a troca é obrigatória na
// entrada, porque a mesma credencial também abre o ERP de quem é da equipe.
export async function habilitarAppConsultor(empresaId: string, participanteId: string, senha?: string, opcoes: { cpfInicial?: boolean } = {}) {
 const db=createAdminClient();
 const {data:p,error}=await db.from("participantes_comerciais").select("id,nome,cpf,email,telefone,whatsapp,usuario_id,status").eq("empresa_id",empresaId).eq("id",participanteId).single();
 if(error||!p||p.status!=="ATIVO")throw new Error("Consultor ativo não encontrado.");
 const cpf=String(p.cpf??"").replace(/\D/g,"");const telefone=String(p.whatsapp||p.telefone||"").replace(/\D/g,"");
 if(cpf.length!==11||telefone.length<10||telefone.length>13)throw new Error("Complete CPF e WhatsApp do consultor para habilitar o app.");
 const cpfInicial=opcoes.cpfInicial===true;
 if(cpfInicial&&!validarCpf(cpf))throw new Error("O CPF do cadastro é inválido. Corrija-o antes de usar como senha inicial.");
 if(cpfInicial)senha=cpf;
 if(senha&&senha.length<8)throw new Error("A nova senha deve ter pelo menos 8 caracteres.");
 let usuarioId=p.usuario_id;
 if(usuarioId && (cpfInicial || !(await isPlatformSuperadmin()))){const {data:vinculos,error:e}=await db.from("empresa_usuarios").select("empresa_id,papel:papeis(codigo)").eq("usuario_id",usuarioId).eq("ativo",true);if(e)throw new Error("Não foi possível verificar a autorização da conta.");if(vinculos?.some(v=>v.empresa_id!==empresaId||[v.papel].flat().some(p=>p&&["super_admin","admin_empresa"].includes(p.codigo))))throw new Error(cpfInicial?"Conta administrativa ou de outra empresa não pode usar o CPF como senha. A pessoa já entra no app com o CPF e a senha atual do sistema.":"Esta conta possui acesso administrativo ou a outras empresas. A senha deve ser alterada pelo próprio usuário ou pelo administrador da plataforma.");}
 const {data:u}=usuarioId?await db.from("usuarios").select("id,auth_user_id").eq("id",usuarioId).single():{data:null};
 if(!u?.auth_user_id){
  // Sem e-mail, o login por CPF usa uma identidade técnica; a senha é redefinida pelo gestor.
  const email=String(p.email??"").trim().toLowerCase()||(cpfInicial?`cpf-${cpf}@parceiro.gauchinho.local`:"");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error("Informe um e-mail válido para criar o acesso.");
  const {data:existente}=await db.from("usuarios").select("id").ilike("email",email).limit(1);
  if(existente?.some(item=>item.id!==usuarioId))throw new Error("Este e-mail já pertence a outro usuário. Revise o vínculo antes de habilitar o acesso.");
  if(!senha)throw new Error("Defina uma nova senha para criar o acesso ao app.");
  const {data:auth,error:authError}=await db.auth.admin.createUser({email,password:senha,email_confirm:true,user_metadata:{cpf},...(cpfInicial?{app_metadata:{exige_troca_senha:true}}:{})});
  if(authError?.code==="weak_password")throw new Error("A senha foi recusada pela política de segurança. Defina outra senha.");
  if(authError||!auth.user)throw new Error("Não foi possível criar o login; verifique se o e-mail já possui acesso.");
  if(usuarioId){const {error:e}=await db.from("usuarios").update({auth_user_id:auth.user.id}).eq("id",usuarioId);if(e){await db.auth.admin.deleteUser(auth.user.id);throw new Error(e.message);}}
  else {const {data:novo,error:e}=await db.from("usuarios").insert({nome:p.nome,email,telefone,auth_user_id:auth.user.id,perfil:"parceiro",ativo:true,is_consultor:true,leads_apenas_proprios:true}).select("id").single();if(e||!novo){await db.auth.admin.deleteUser(auth.user.id);throw new Error(e?.message??"Falha ao criar usuário");}usuarioId=novo.id;}
  const {error:linkError}=await db.from("participantes_comerciais").update({usuario_id:usuarioId}).eq("empresa_id",empresaId).eq("id",p.id);if(linkError)throw new Error(linkError.message);
 }else if(senha){
  let appMetadata:Record<string,unknown>|undefined;
  if(cpfInicial){const {data:atual,error:e}=await db.auth.admin.getUserById(u.auth_user_id);if(e||!atual.user)throw new Error("Não foi possível verificar a conta.");appMetadata={...atual.user.app_metadata,exige_troca_senha:true};}
  const {error:e}=await db.auth.admin.updateUserById(u.auth_user_id,{password:senha,...(appMetadata?{app_metadata:appMetadata}:{})});if(e)throw new Error("Não foi possível alterar a senha.");}
 if(!usuarioId)throw new Error("Usuário não vinculado.");
 const {data:link}=await db.from("empresa_usuarios").select("ativo").eq("empresa_id",empresaId).eq("usuario_id",usuarioId).maybeSingle();
 if(link&&!link.ativo)throw new Error("Vínculo de usuário inativo; reative-o em Usuários antes de habilitar o app.");
 if(!link){const {data:papel}=await db.from("papeis").select("id").eq("escopo","COMPANY").eq("codigo","consultor").is("empresa_id",null).single();if(!papel)throw new Error("Papel consultor não encontrado.");const {error:e}=await db.from("empresa_usuarios").insert({empresa_id:empresaId,usuario_id:usuarioId,papel_id:papel.id,ativo:true,origem:"APP_INDICADOR_CONSULTOR",erp_modulos_visiveis:[]});if(e)throw new Error(e.message);}
 const {indicador}=await resolveIndicadorAppSession(empresaId,usuarioId);if(!indicador)throw new Error("Não foi possível habilitar o programa. Verifique CPF e telefone duplicados.");
 const {error:auditoriaError}=await db.from("participante_auditoria").insert({empresa_id:empresaId,participante_id:p.id,acao:"ATUALIZAR",motivo:"Acesso ao app habilitado pelo gestor",payload:{origem:"CONSULTORES",senha_alterada:Boolean(senha),senha_inicial_cpf:cpfInicial}});
 if(auditoriaError)throw new Error("Acesso habilitado, mas houve falha no registro de auditoria.");
}
