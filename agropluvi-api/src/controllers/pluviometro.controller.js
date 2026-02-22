import * as pluviometroService from '../services/pluviometro.service.js';

export async function listar(req, res) {
  try {
    const pluviometros = await pluviometroService.listarPluviometros(req.user.id);
    res.json(pluviometros);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao listar pluviômetros' });
  }
}

export async function obter(req, res) {
  try {
    const { id } = req.params;
    const pluviometro = await pluviometroService.obterPluviometro(id, req.user.id);
    
    if (!pluviometro) {
      return res.status(404).json({ erro: 'Pluviômetro não encontrado' });
    }
    
    res.json(pluviometro);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao obter pluviômetro' });
  }
}

export async function criar(req, res) {
  try {
    console.log('📝 Recebendo requisição para criar pluviômetro');
    console.log('📦 Body recebido:', JSON.stringify(req.body, null, 2));
    console.log('👤 Usuário autenticado:', req.user ? { id: req.user.id } : 'NÃO AUTENTICADO');
    
    const { nome, latitude, longitude, descricao } = req.body;
    
    // Validação de entrada
    if (!nome || nome.trim() === '') {
      console.log('❌ Validação falhou: Nome vazio');
      return res.status(400).json({ erro: 'Nome é obrigatório' });
    }
    
    if (latitude === undefined || latitude === null || isNaN(latitude)) {
      console.log('❌ Validação falhou: Latitude inválida', latitude);
      return res.status(400).json({ erro: 'Latitude é obrigatória e deve ser um número válido' });
    }
    
    if (longitude === undefined || longitude === null || isNaN(longitude)) {
      console.log('❌ Validação falhou: Longitude inválida', longitude);
      return res.status(400).json({ erro: 'Longitude é obrigatória e deve ser um número válido' });
    }
    
    // Validar se usuário está autenticado
    if (!req.user || !req.user.id) {
      console.log('❌ Validação falhou: Usuário não autenticado');
      return res.status(401).json({ erro: 'Usuário não autenticado' });
    }
    
    // Validar range de coordenadas
    if (latitude < -90 || latitude > 90) {
      console.log('❌ Validação falhou: Latitude fora do range', latitude);
      return res.status(400).json({ erro: 'Latitude deve estar entre -90 e 90' });
    }
    
    if (longitude < -180 || longitude > 180) {
      console.log('❌ Validação falhou: Longitude fora do range', longitude);
      return res.status(400).json({ erro: 'Longitude deve estar entre -180 e 180' });
    }
    
    console.log('✅ Validações passaram. Chamando serviço...');
    const dadosParaSalvar = { 
      nome: nome.trim(), 
      latitude: parseFloat(latitude), 
      longitude: parseFloat(longitude), 
      descricao 
    };
    console.log('💾 Dados para salvar:', dadosParaSalvar);
    console.log('👤 ID do usuário:', req.user.id);
    
    const pluviometro = await pluviometroService.criarPluviometro(
      dadosParaSalvar,
      req.user.id
    );
    
    console.log('✅ Pluviômetro criado com sucesso:', pluviometro);
    res.status(201).json(pluviometro);
  } catch (error) {
    console.error('❌ Erro ao criar pluviômetro:', error);
    console.error('❌ Stack trace:', error.stack);
    console.error('❌ Código do erro:', error.code);
    console.error('❌ Mensagem do erro:', error.message);
    
    // Tratamento de erros específicos do banco de dados
    if (error.code === '42P01') {
      console.error('❌ ERRO CRÍTICO: Tabela pluviometros não existe!');
      return res.status(500).json({ 
        erro: 'Tabela pluviometros não existe. Execute as migrations do banco de dados.' 
      });
    }
    
    if (error.code === '23503') {
      console.error('❌ ERRO: Foreign key violation - Usuário não encontrado');
      return res.status(400).json({ 
        erro: 'Usuário não encontrado. Faça login novamente.' 
      });
    }
    
    if (error.code === '23505') {
      console.error('❌ ERRO: Unique constraint violation');
      return res.status(400).json({ 
        erro: 'Já existe um pluviômetro com este nome para este usuário.' 
      });
    }
    
    // Mensagem de erro mais detalhada em desenvolvimento
    const errorMessage = process.env.NODE_ENV === 'development' 
      ? error.message 
      : 'Erro ao criar pluviômetro';
    
    res.status(500).json({ erro: errorMessage });
  }
}

export async function atualizar(req, res) {
  try {
    const { id } = req.params;
    const { nome, latitude, longitude, descricao } = req.body;
    
    if (!nome || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ erro: 'Nome, latitude e longitude são obrigatórios' });
    }
    
    const pluviometro = await pluviometroService.atualizarPluviometro(
      id,
      { nome, latitude, longitude, descricao },
      req.user.id
    );
    
    if (!pluviometro) {
      return res.status(404).json({ erro: 'Pluviômetro não encontrado' });
    }
    
    res.json(pluviometro);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao atualizar pluviômetro' });
  }
}

export async function deletar(req, res) {
  try {
    const { id } = req.params;
    const pluviometro = await pluviometroService.deletarPluviometro(id, req.user.id);
    
    if (!pluviometro) {
      return res.status(404).json({ erro: 'Pluviômetro não encontrado' });
    }
    
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao deletar pluviômetro' });
  }
}
