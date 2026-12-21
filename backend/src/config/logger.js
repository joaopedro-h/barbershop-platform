import pino from 'pino';
import { env } from './env.js';

export const logger = pino({
    transport: env.nodeEnv === 'development' ? { target: 'pino-pretty' } : undefined,
});