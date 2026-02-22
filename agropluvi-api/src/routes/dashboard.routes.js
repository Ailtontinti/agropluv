import { Router } from 'express';
import { auth } from '../middlewares/auth.middleware.js';
import { getDashboard } from '../controllers/dashboard.controller.js';

const router = Router();

// Dashboard requer autenticação para dados do usuário
router.get('/', auth, getDashboard);

export default router;
