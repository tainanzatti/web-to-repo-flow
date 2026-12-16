CREATE TABLE public.controle_itens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tipo text NOT NULL,
  titulo text NOT NULL,
  status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','andamento','concluido')),
  data date,
  local text,
  notas text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.controle_itens TO authenticated;
GRANT ALL ON public.controle_itens TO service_role;
ALTER TABLE public.controle_itens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuários gerenciam próprios itens" ON public.controle_itens
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);
CREATE INDEX controle_itens_user_tipo_idx ON public.controle_itens (user_id, tipo, data);