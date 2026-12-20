import { AppError } from '../errors/app-error.js';

export function errorHandler(err, req, res, next) {

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            error: { code: err.code, message: err.message, details: err.details },
        });
    }

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: { code: 'INVALID_JSON', message: 'O corpo da requisição não é um JSON válido.' },
        });
    }

    console.error(err);

    return res.status(500).json({
        error: { code: 'INTERNAL_ERROR', message: 'Erro interno do servidor.' },
    });

}