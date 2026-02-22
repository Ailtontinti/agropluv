import { Router } from 'express';
import { auth } from '../middlewares/auth.middleware.js';
import * as pluviometroController from '../controllers/pluviometro.controller.js';

const router = Router();

// Todas as rotas requerem autenticação
router.use(auth);

router.get('/', pluviometroController.listar);
router.get('/:id', pluviometroController.obter);
router.post('/', pluviometroController.criar);
router.put('/:id', pluviometroController.atualizar);
router.delete('/:id', pluviometroController.deletar);

export default router;
