"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type RecuperarSenhaState = {
  ok: boolean;
  message: string;
};

export async function solicitarRecuperacaoSenhaAction(
  _prevState: RecuperarSenhaState | null,
  formData: FormData,
  destino?: "parceiro",
): Promise<RecuperarSenhaState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!email || !email.includes("@")) {
    return {
      ok: false,
      message: "Por favor, informe um endereço de e-mail válido.",
    };
  }

  try {
    const headersList = await headers();
    const host = headersList.get("host") || new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.gauchinhoconsorcios.com.br").host;
    const proto = headersList.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
    const origin = `${proto}://${host}`;
    const referer = headersList.get("referer") || "";
    const next = destino === "parceiro" || referer.includes("/app-indicador/")
      ? "/definir-senha?next=/app-indicador"
      : "/definir-senha";
    const redirectTo = `${origin}/auth/confirm?next=${encodeURIComponent(next)}`;

    const admin = createAdminClient();
    const { data: usuario, error: usuarioErr } = await admin
      .from("usuarios")
      .select("id, email, auth_user_id, ativo")
      .ilike("email", email)
      .maybeSingle();

    if (usuarioErr) {
      console.error("[solicitarRecuperacaoSenha] Erro ao buscar usuário:", usuarioErr);
    }

    // Se o usuário não existir no sistema de negócio, retorna mensagem genérica (prevenção de enumeração)
    if (!usuario) {
      return {
        ok: true,
        message: "Se o e-mail estiver cadastrado, você receberá instruções para redefinir sua senha em instantes. Verifique sua caixa de entrada e pasta de spam.",
      };
    }

    if (!usuario.ativo) {
      return {
        ok: false,
        message: "Esta conta está desativada no sistema. Solicite a reativação ao administrador.",
      };
    }

    // Caso o usuário exista mas ainda não possua auth_user_id vinculado (ex: dados legados)
    if (!usuario.auth_user_id) {
      const { data: authCreated, error: createError } = await admin.auth.admin.createUser({
        email: usuario.email,
        password: randomBytes(24).toString("base64url"),
        email_confirm: true,
        app_metadata: { exige_troca_senha: true },
      });
      if (!createError && authCreated?.user?.id) {
        await admin
          .from("usuarios")
          .update({ auth_user_id: authCreated.user.id })
          .eq("id", usuario.id);
      }
    }

    // Indicadores legados foram criados com e-mail técnico baseado em CPF.
    // Antes de enviar a recuperação, migra somente a identidade do Auth para
    // o e-mail de contato já confirmado no registro de negócio.
    if (usuario.auth_user_id) {
      const { data: authUser } = await admin.auth.admin.getUserById(usuario.auth_user_id);
      if (authUser.user?.email && authUser.user.email.toLowerCase() !== usuario.email.toLowerCase()) {
        const { error: emailError } = await admin.auth.admin.updateUserById(usuario.auth_user_id, {
          email: usuario.email,
          email_confirm: true,
        });
        if (emailError) console.error("[solicitarRecuperacaoSenha] Erro ao atualizar e-mail do Auth:", emailError);
      }
    }

    const supabase = await createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(usuario.email, {
      redirectTo,
    });

    if (resetError) {
      console.error("[solicitarRecuperacaoSenha] Erro resetPasswordForEmail:", resetError);
      return {
        ok: false,
        message: resetError.status === 429
          ? "Aguarde alguns minutos antes de pedir outro link de recuperação."
          : "Não foi possível enviar o link de recuperação agora. Tente novamente mais tarde.",
      };
    }

    return {
      ok: true,
      message: "Se o e-mail estiver cadastrado, você receberá instruções para redefinir sua senha em instantes. Verifique sua caixa de entrada e pasta de spam.",
    };
  } catch (err) {
    console.error("[solicitarRecuperacaoSenha] Erro inesperado:", err);
    return {
      ok: false,
      message: "Ocorreu um erro ao processar sua solicitação. Tente novamente mais tarde.",
    };
  }
}
