import { Router } from 'express';
import { auth } from '../middlewares/auth.middleware.js';
import { exportarKML } from '../controllers/kml.controller.js';

const router = Router();

// Rota requer autenticação
router.use(auth);

router.get('/export', exportarKML);

export default router;
