import { AppError } from '../errors/app-error.js';

/**
 * Responde 404 quando nenhuma rota atendeu a requisição.
 * Deve ser registrado no app.js depois de todas as rotas.
*/

export function notFound(req, res) {
    throw new AppError("Rota não encontrada", 404, 'NOT_FOUND');
}