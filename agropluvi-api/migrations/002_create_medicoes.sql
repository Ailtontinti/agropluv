-- Migration: Criar tabela de medições
-- Descrição: Armazena as medições de chuva por pluviômetro e data

CREATE TABLE IF NOT EXISTS medicoes (
  id SERIAL PRIMARY KEY,
  pluviometro_id INTEGER NOT NULL REFERENCES pluviometros(id) ON DELETE CASCADE,
  data DATE NOT NULL,
  chuva_mm DECIMAL(5, 2) NOT NULL CHECK (chuva_mm >= 0),
  observacoes TEXT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(pluviometro_id, data)
);

-- Índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_medicoes_pluviometro ON medicoes(pluviometro_id);
CREATE INDEX IF NOT EXISTS idx_medicoes_data ON medicoes(data);
CREATE INDEX IF NOT EXISTS idx_medicoes_usuario ON medicoes(usuario_id);
CREATE INDEX IF NOT EXISTS idx_medicoes_data_range ON medicoes(data DESC);

-- Comentários
COMMENT ON TABLE medicoes IS 'Armazena as medições de chuva por pluviômetro e data';
COMMENT ON COLUMN medicoes.chuva_mm IS 'Quantidade de chuva em milímetros';
COMMENT ON COLUMN medicoes.data IS 'Data da medição (sem hora)';
COMMENT ON CONSTRAINT medicoes_pluviometro_id_data_key ON medicoes IS 'Garante uma única medição por pluviômetro por dia';
