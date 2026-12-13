import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  sessionSecret:
    process.env.SESSION_SECRET || 'safelink-dev-only-session-secret-change-in-production-2026',
  sessionTtlHours: Number(process.env.SESSION_TTL_HOURS || 12),
  simulationMode: process.env.SAFELINK_SIMULATION_MODE !== 'false',
  cookieName: 'safelink_sid',
  csrfCookieName: 'safelink_csrf',
};
