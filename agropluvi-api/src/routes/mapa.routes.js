import { Router } from 'express';
import { auth } from '../middlewares/auth.middleware.js';
import { obterDados } from '../controllers/mapa.controller.js';

const router = Router();

// Rota requer autenticação
router.use(auth);

router.get('/', obterDados);

export default router;
