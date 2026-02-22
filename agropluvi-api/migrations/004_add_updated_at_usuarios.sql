-- Migration: Adicionar coluna updated_at na tabela usuarios
-- Descrição: Adiciona a coluna updated_at para rastrear quando o perfil foi atualizado

-- Adicionar coluna updated_at se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'usuarios' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE usuarios ADD COLUMN updated_at TIMESTAMP DEFAULT NOW();
    RAISE NOTICE 'Coluna "updated_at" adicionada à tabela usuarios';
  ELSE
    RAISE NOTICE 'Coluna "updated_at" já existe na tabela usuarios';
  END IF;
END $$;

-- Comentário
COMMENT ON COLUMN usuarios.updated_at IS 'Data e hora da última atualização do perfil';
