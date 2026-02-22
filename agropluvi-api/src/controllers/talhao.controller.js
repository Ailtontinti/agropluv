import * as talhaoService from '../services/talhao.service.js';

export async function listar(req, res) {
  try {
    const talhoes = await talhaoService.listarTalhoes(req.user.id);
    res.json(talhoes);
  } catch (error) {
    console.error('❌ Erro ao listar talhões:', error);
    res.status(500).json({ erro: 'Erro ao listar talhões' });
  }
}

export async function obter(req, res) {
  try {
    const { id } = req.params;
    const talhao = await talhaoService.obterTalhao(id, req.user.id);
    
    if (!talhao) {
      return res.status(404).json({ erro: 'Talhão não encontrado' });
    }
    
    res.json(talhao);
  } catch (error) {
    console.error('❌ Erro ao obter talhão:', error);
    res.status(500).json({ erro: 'Erro ao obter talhão' });
  }
}

export async function criar(req, res) {
  try {
    const { nome, area_hectares, descricao, latitude, longitude } = req.body;
    
    // Validação de entrada
    if (!nome || nome.trim() === '') {
      return res.status(400).json({ erro: 'Nome é obrigatório' });
    }
    
    // Validar coordenadas se fornecidas
    if (latitude !== undefined && latitude !== null) {
      if (isNaN(latitude) || latitude < -90 || latitude > 90) {
        return res.status(400).json({ erro: 'Latitude deve estar entre -90 e 90' });
      }
    }
    
    if (longitude !== undefined && longitude !== null) {
      if (isNaN(longitude) || longitude < -180 || longitude > 180) {
        return res.status(400).json({ erro: 'Longitude deve estar entre -180 e 180' });
      }
    }
    
    // Validar área se fornecida
    if (area_hectares !== undefined && area_hectares !== null) {
      if (isNaN(area_hectares) || area_hectares < 0) {
        return res.status(400).json({ erro: 'Área deve ser um número positivo' });
      }
    }
    
    // Validar se usuário está autenticado
    if (!req.user || !req.user.id) {
      return res.status(401).json({ erro: 'Usuário não autenticado' });
    }
    
    const talhao = await talhaoService.criarTalhao(
      { 
        nome: nome.trim(), 
        area_hectares: area_hectares ? parseFloat(area_hectares) : null,
        descricao,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
      },
      req.user.id
    );
    
    res.status(201).json(talhao);
  } catch (error) {
    console.error('❌ Erro ao criar talhão:', error);
    
    // Tratamento de erros específicos do banco de dados
    if (error.code === '42P01') {
      return res.status(500).json({ 
        erro: 'Tabela talhoes não existe. Execute as migrations do banco de dados.' 
      });
    }
    
    if (error.code === '23503') {
      return res.status(400).json({ 
        erro: 'Usuário não encontrado. Faça login novamente.' 
      });
    }
    
    const errorMessage = process.env.NODE_ENV === 'development' 
      ? error.message 
      : 'Erro ao criar talhão';
    
    res.status(500).json({ erro: errorMessage });
  }
}

export async function atualizar(req, res) {
  try {
    const { id } = req.params;
    const { nome, area_hectares, descricao, latitude, longitude } = req.body;
    
    if (!nome || nome.trim() === '') {
      return res.status(400).json({ erro: 'Nome é obrigatório' });
    }
    
    // Validar coordenadas se fornecidas
    if (latitude !== undefined && latitude !== null) {
      if (isNaN(latitude) || latitude < -90 || latitude > 90) {
        return res.status(400).json({ erro: 'Latitude deve estar entre -90 e 90' });
      }
    }
    
    if (longitude !== undefined && longitude !== null) {
      if (isNaN(longitude) || longitude < -180 || longitude > 180) {
        return res.status(400).json({ erro: 'Longitude deve estar entre -180 e 180' });
      }
    }
    
    // Validar área se fornecida
    if (area_hectares !== undefined && area_hectares !== null) {
      if (isNaN(area_hectares) || area_hectares < 0) {
        return res.status(400).json({ erro: 'Área deve ser um número positivo' });
      }
    }
    
    const talhao = await talhaoService.atualizarTalhao(
      id,
      { 
        nome: nome.trim(),
        area_hectares: area_hectares ? parseFloat(area_hectares) : null,
        descricao,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
      },
      req.user.id
    );
    
    if (!talhao) {
      return res.status(404).json({ erro: 'Talhão não encontrado' });
    }
    
    res.json(talhao);
  } catch (error) {
    console.error('❌ Erro ao atualizar talhão:', error);
    res.status(500).json({ erro: 'Erro ao atualizar talhão' });
  }
}

export async function deletar(req, res) {
  try {
    const { id } = req.params;
    const talhao = await talhaoService.deletarTalhao(id, req.user.id);
    
    if (!talhao) {
      return res.status(404).json({ erro: 'Talhão não encontrado' });
    }
    
    res.status(204).send();
  } catch (error) {
    console.error('❌ Erro ao deletar talhão:', error);
    res.status(500).json({ erro: 'Erro ao deletar talhão' });
  }
}
