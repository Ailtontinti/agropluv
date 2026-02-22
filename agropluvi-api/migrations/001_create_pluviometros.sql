-- Migration: Criar tabela de pluviômetros
-- Descrição: Armazena os pluviômetros cadastrados pelos usuários

CREATE TABLE IF NOT EXISTS pluviometros (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  descricao TEXT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_pluviometros_usuario ON pluviometros(usuario_id);
CREATE INDEX IF NOT EXISTS idx_pluviometros_coordenadas ON pluviometros(latitude, longitude);

-- Comentários
COMMENT ON TABLE pluviometros IS 'Armazena os pluviômetros cadastrados pelos usuários';
COMMENT ON COLUMN pluviometros.latitude IS 'Latitude do pluviômetro (formato decimal)';
COMMENT ON COLUMN pluviometros.longitude IS 'Longitude do pluviômetro (formato decimal)';
COMMENT ON COLUMN pluviometros.descricao IS 'Descrição opcional do pluviômetro';
