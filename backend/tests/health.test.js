import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { pool } from '../src/database/connection.js';

// Depois de todos os testes do arquivo, fecha as conexões com o banco.
afterAll(async () => {
    await pool.end();
});

describe('GET /api/v1/health', () => {
    it('Responde 200 quando a API e o banco estão funcionando.', async () => {
        const response = await request(app).get('/api/v1/health');

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ data: { status: 'ok', database: 'ok' } });
    });
});

describe('Rota inexistente', () => {
    it('Responde 404 no formato padrão de erro.', async () => {
        const response = await request(app).get('/api/v1/rota-inexistente');

        expect(response.status).toBe(404);
        expect(response.body.error.code).toBe('NOT_FOUND');
    });
});