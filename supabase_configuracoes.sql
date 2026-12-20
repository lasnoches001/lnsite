-- Tabela de configurações compartilhadas entre administradores (R2, ImgBB, Telegram)
-- Execute este script uma vez no SQL Editor do Supabase.

CREATE TABLE IF NOT EXISTS public.configuracoes (
  chave TEXT PRIMARY KEY,
  valor JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.configuracoes ENABLE ROW LEVEL SECURITY;

-- Apenas administradores autenticados podem ler e salvar configurações
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'configuracoes' AND policyname = 'Admins podem ler configuracoes'
  ) THEN
    CREATE POLICY "Admins podem ler configuracoes"
      ON public.configuracoes
      FOR SELECT
      TO authenticated
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'configuracoes' AND policyname = 'Admins podem inserir configuracoes'
  ) THEN
    CREATE POLICY "Admins podem inserir configuracoes"
      ON public.configuracoes
      FOR INSERT
      TO authenticated
      WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'configuracoes' AND policyname = 'Admins podem atualizar configuracoes'
  ) THEN
    CREATE POLICY "Admins podem atualizar configuracoes"
      ON public.configuracoes
      FOR UPDATE
      TO authenticated
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;
