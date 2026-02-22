import { Router } from 'express';
import { auth } from '../middlewares/auth.middleware.js';
import * as talhaoController from '../controllers/talhao.controller.js';

const router = Router();

// Todas as rotas requerem autenticação
router.use(auth);

router.get('/', talhaoController.listar);
router.get('/:id', talhaoController.obter);
router.post('/', talhaoController.criar);
router.put('/:id', talhaoController.atualizar);
router.delete('/:id', talhaoController.deletar);

export default router;
