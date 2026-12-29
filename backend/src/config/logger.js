import pino from 'pino';
import { env } from './env.js';

/**
 * Cria a instância do logger da aplicação, responsável por registrar os logs do servidor.
 * É usada direto fora das requisições, como no server.js, e também pelo http-logger.
*/

export const logger = pino({
    level: env.nodeEnv === 'test' ? 'silent' : 'info', // Nos testes, não registra logs.
    transport: env.nodeEnv === 'development' ? { target: 'pino-pretty' } : undefined, // Em desenvolvimento, deixa o log legível no terminal. Nos outros ambientes, sai em JSON.
});

