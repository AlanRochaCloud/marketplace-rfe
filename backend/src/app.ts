import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';

import apiRoutes from './routes/index.js';
import commissionRoutes from './routes/commission.routes.js';
import anexo24Routes from './routes/anexo24.routes.js';

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((s) => s.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'rfe-marketplace-api' });
  });

  /** Rutas agrupadas: auth, rfe, disponibilidad, contacts */
  app.use('/api', apiRoutes);
  app.use('/api/commissions', commissionRoutes);
  app.use('/api/anexo24', anexo24Routes);

  app.use(errorHandler);
  return app;
}
