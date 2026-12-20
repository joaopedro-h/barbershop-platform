import { AppError } from '../errors/app-error.js';

export function notFound(req, res) {
    throw new AppError("Rota não encontrada", 404, 'NOT_FOUND');
}