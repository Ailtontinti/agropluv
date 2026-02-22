import * as medicaoService from '../services/medicao.service.js';

export async function listar(req, res) {
  try {
    const filtros = {
      pluviometro_id: req.query.pluviometro_id,
      data_inicio: req.query.data_inicio,
      data_fim: req.query.data_fim,
    };
    
    const medicoes = await medicaoService.listarMedicoes(filtros, req.user.id);
    res.json(medicoes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao listar medições' });
  }
}

export async function obter(req, res) {
  try {
    const { id } = req.params;
    const medicao = await medicaoService.obterMedicao(id, req.user.id);
    
    if (!medicao) {
      return res.status(404).json({ erro: 'Medição não encontrada' });
    }
    
    res.json(medicao);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao obter medição' });
  }
}

export async function criar(req, res) {
  try {
    const { pluviometro_id, data, chuva_mm, observacoes } = req.body;
    
    if (!pluviometro_id || !data || chuva_mm === undefined) {
      return res.status(400).json({ erro: 'Pluviômetro, data e chuva_mm são obrigatórios' });
    }
    
    if (chuva_mm < 0) {
      return res.status(400).json({ erro: 'Chuva não pode ser negativa' });
    }
    
    const medicao = await medicaoService.criarMedicao(
      { pluviometro_id, data, chuva_mm, observacoes },
      req.user.id
    );
    
    res.status(201).json(medicao);
  } catch (error) {
    console.error(error);
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({ erro: error.message });
    }
    res.status(500).json({ erro: 'Erro ao criar medição' });
  }
}

export async function atualizar(req, res) {
  try {
    const { id } = req.params;
    const { chuva_mm, observacoes } = req.body;
    
    if (chuva_mm === undefined) {
      return res.status(400).json({ erro: 'chuva_mm é obrigatório' });
    }
    
    if (chuva_mm < 0) {
      return res.status(400).json({ erro: 'Chuva não pode ser negativa' });
    }
    
    const medicao = await medicaoService.atualizarMedicao(
      id,
      { chuva_mm, observacoes },
      req.user.id
    );
    
    if (!medicao) {
      return res.status(404).json({ erro: 'Medição não encontrada' });
    }
    
    res.json(medicao);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao atualizar medição' });
  }
}

export async function deletar(req, res) {
  try {
    const { id } = req.params;
    const medicao = await medicaoService.deletarMedicao(id, req.user.id);
    
    if (!medicao) {
      return res.status(404).json({ erro: 'Medição não encontrada' });
    }
    
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao deletar medição' });
  }
}
