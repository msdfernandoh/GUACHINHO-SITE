-- Retira as ofertas e encerra as reservas na mesma transação.
CREATE OR REPLACE FUNCTION public.inativar_ofertas_contempladas(
  p_empresa_id uuid, p_dono_auth_id uuid
) RETURNS integer
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_cotas uuid[];
BEGIN
  WITH retiradas AS (
    UPDATE public.contempladas_cotas
    SET status = 'INATIVA', updated_at = now(),
        exclusao_solicitada_em = NULL, exclusao_solicitada_por = NULL, exclusao_motivo = NULL
    WHERE empresa_id = p_empresa_id AND dono_auth_id = p_dono_auth_id
      AND status IN ('DISPONIVEL', 'RESERVADA')
    RETURNING id
  )
  SELECT ARRAY(SELECT id FROM retiradas) INTO v_cotas;

  UPDATE public.contempladas_reservas
  SET status = 'CANCELADA'
  WHERE empresa_id = p_empresa_id AND status = 'ATIVA' AND cota_ids && v_cotas;

  RETURN cardinality(v_cotas);
END;
$$;

CREATE OR REPLACE FUNCTION public.remover_cotas_parceiro_contempladas(
  p_empresa_id uuid, p_usuario_portal_id uuid
) RETURNS integer
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_dono_auth_id uuid;
BEGIN
  SELECT auth_user_id INTO v_dono_auth_id
  FROM public.contempladas_usuarios
  WHERE empresa_id = p_empresa_id AND id = p_usuario_portal_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Parceiro não encontrado.';
  END IF;

  RETURN public.inativar_ofertas_contempladas(p_empresa_id, v_dono_auth_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.inativar_ofertas_ao_bloquear_parceiro_contempladas()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  PERFORM public.inativar_ofertas_contempladas(NEW.empresa_id, NEW.auth_user_id);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS contempladas_usuario_inativar_ofertas ON public.contempladas_usuarios;
CREATE TRIGGER contempladas_usuario_inativar_ofertas
AFTER UPDATE OF ativo ON public.contempladas_usuarios
FOR EACH ROW WHEN (OLD.ativo AND NOT NEW.ativo)
EXECUTE FUNCTION public.inativar_ofertas_ao_bloquear_parceiro_contempladas();

-- A mesma linha do parceiro serializa a publicação com a retirada/inativação.
CREATE OR REPLACE FUNCTION public.verificar_parceiro_ativo_contempladas()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_ativo boolean;
BEGIN
  SELECT ativo INTO v_ativo
  FROM public.contempladas_usuarios
  WHERE empresa_id = NEW.empresa_id AND auth_user_id = NEW.dono_auth_id
  FOR SHARE;
  IF v_ativo IS FALSE THEN
    RAISE EXCEPTION 'O parceiro está inativo no portal de contempladas.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS contempladas_cota_parceiro_ativo ON public.contempladas_cotas;
CREATE TRIGGER contempladas_cota_parceiro_ativo
BEFORE INSERT OR UPDATE OF status, dono_auth_id, empresa_id ON public.contempladas_cotas
FOR EACH ROW WHEN (NEW.status IN ('DISPONIVEL', 'RESERVADA'))
EXECUTE FUNCTION public.verificar_parceiro_ativo_contempladas();

CREATE OR REPLACE FUNCTION public.verificar_reserva_contempladas()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  PERFORM id FROM public.contempladas_usuarios
  WHERE empresa_id = NEW.empresa_id AND auth_user_id = NEW.dono_auth_id
  FOR SHARE;

  IF EXISTS (
    SELECT 1 FROM public.contempladas_cotas
    WHERE empresa_id = NEW.empresa_id AND id = ANY(NEW.cota_ids) AND status = 'INATIVA'
  ) THEN
    RAISE EXCEPTION 'Uma das cotas foi retirada do portal.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS contempladas_reserva_cota_ativa ON public.contempladas_reservas;
CREATE TRIGGER contempladas_reserva_cota_ativa
BEFORE INSERT ON public.contempladas_reservas
FOR EACH ROW WHEN (NEW.status = 'ATIVA')
EXECUTE FUNCTION public.verificar_reserva_contempladas();

REVOKE ALL ON FUNCTION public.inativar_ofertas_contempladas(uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.remover_cotas_parceiro_contempladas(uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.inativar_ofertas_ao_bloquear_parceiro_contempladas() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.verificar_parceiro_ativo_contempladas() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.verificar_reserva_contempladas() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.inativar_ofertas_contempladas(uuid, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.remover_cotas_parceiro_contempladas(uuid, uuid) TO service_role;
