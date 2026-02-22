// .env já é carregado em server.js antes deste módulo
import express from 'express';
import cors from 'cors';

import dashboardRoutes from './routes/dashboard.routes.js';
import authRoutes from './routes/auth.routes.js';
import pluviometroRoutes from './routes/pluviometro.routes.js';
import medicaoRoutes from './routes/medicao.routes.js';
import talhaoRoutes from './routes/talhao.routes.js';
import kmlRoutes from './routes/kml.routes.js';
import mapaRoutes from './routes/mapa.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/pluviometros', pluviometroRoutes);
app.use('/medicoes', medicaoRoutes);
app.use('/talhoes', talhaoRoutes);
app.use('/kml', kmlRoutes);
app.use('/mapa', mapaRoutes);

// Middleware de tratamento de erros
app.use((err, req, res, next) => {
  console.error('❌ Erro não tratado:', err);

  res.status(500).json({
    erro: 'Erro interno do servidor',
    mensagem:
      process.env.NODE_ENV === 'development'
        ? err.message
        : undefined,
  });
});

// Middleware para rotas não encontradas
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

export default app;