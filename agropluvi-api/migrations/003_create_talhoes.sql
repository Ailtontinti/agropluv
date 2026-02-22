-- Migration: Criar tabela de talhões
-- Descrição: Armazena os talhões (propriedades rurais) cadastrados pelos usuários

CREATE TABLE IF NOT EXISTS talhoes (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  area_hectares DECIMAL(10, 2),
  descricao TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_talhoes_usuario ON talhoes(usuario_id);
CREATE INDEX IF NOT EXISTS idx_talhoes_coordenadas ON talhoes(latitude, longitude);

-- Comentários
COMMENT ON TABLE talhoes IS 'Armazena os talhões (propriedades rurais) cadastrados pelos produtores';
COMMENT ON COLUMN talhoes.area_hectares IS 'Área do talhão em hectares';
COMMENT ON COLUMN talhoes.latitude IS 'Latitude do talhão (formato decimal)';
COMMENT ON COLUMN talhoes.longitude IS 'Longitude do talhão (formato decimal)';
