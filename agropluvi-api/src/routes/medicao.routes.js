import { Router } from 'express';
import { auth } from '../middlewares/auth.middleware.js';
import * as medicaoController from '../controllers/medicao.controller.js';

const router = Router();

// Todas as rotas requerem autenticação
router.use(auth);

router.get('/', medicaoController.listar);
router.get('/:id', medicaoController.obter);
router.post('/', medicaoController.criar);
router.put('/:id', medicaoController.atualizar);
router.delete('/:id', medicaoController.deletar);

export default router;
