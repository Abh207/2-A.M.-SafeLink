import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import { attachSession } from './middleware/auth.js';
import publicRoutes from './routes/public.js';
import authRoutes from './routes/auth.js';
import incidentRoutes from './routes/incidents.js';
import responderRoutes from './routes/responder.js';
import adminRoutes from './routes/admin.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.clientOrigin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '200kb' }));
  app.use(cookieParser());
  app.use(attachSession);

  app.use('/api', publicRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/incidents', incidentRoutes);
  app.use('/api/responder', responderRoutes);
  app.use('/api/admin', adminRoutes);

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (config.nodeEnv !== 'test') {
      console.error('Unhandled server error:', err);
    }
    res.status(500).json({
      error: 'An unexpected server error occurred. If this is an emergency, use Direct Call.',
    });
  });

  return app;
}
