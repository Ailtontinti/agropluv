-- Script para criar/corrigir a tabela usuarios
-- Execute este arquivo se a tabela não existir ou estiver com estrutura incorreta

-- Criar tabela se não existir
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Adicionar coluna senha se não existir (caso a tabela já exista)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'usuarios' AND column_name = 'senha'
  ) THEN
    ALTER TABLE usuarios ADD COLUMN senha VARCHAR(255);
    RAISE NOTICE 'Coluna "senha" adicionada à tabela usuarios';
  ELSE
    RAISE NOTICE 'Coluna "senha" já existe na tabela usuarios';
  END IF;
END $$;

-- Verificar estrutura final
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns
WHERE table_name = 'usuarios'
ORDER BY ordinal_position;
