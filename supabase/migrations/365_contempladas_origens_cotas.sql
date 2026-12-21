CREATE TABLE IF NOT EXISTS public.contempladas_origens (
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  sigla text NOT NULL CHECK (sigla ~ '^[A-Z0-9]{2,10}$'),
  nome text NOT NULL CHECK (char_length(btrim(nome)) BETWEEN 2 AND 100),
  criado_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (empresa_id, sigla)
);

ALTER TABLE public.contempladas_origens ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.contempladas_origens FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.contempladas_origens TO service_role;

ALTER TABLE public.contempladas_cotas
  ADD COLUMN IF NOT EXISTS origem_sigla text;
ALTER TABLE public.contempladas_lotes
  ADD COLUMN IF NOT EXISTS origem_sigla text;

ALTER TABLE public.contempladas_cotas
  ADD CONSTRAINT contempladas_cotas_origem_fk FOREIGN KEY (empresa_id, origem_sigla)
  REFERENCES public.contempladas_origens(empresa_id, sigla);
ALTER TABLE public.contempladas_lotes
  ADD CONSTRAINT contempladas_lotes_origem_fk FOREIGN KEY (empresa_id, origem_sigla)
  REFERENCES public.contempladas_origens(empresa_id, sigla);
