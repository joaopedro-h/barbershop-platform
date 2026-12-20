import { AppError } from '../errors/app-error.js';

/**
 * Tratamento central de erros: todo erro da aplicação termina aqui.
 * Deve ser o último middleware registrado no app.js.
*/

export function errorHandler(err, req, res, next) { // Os quatro parâmetros são obrigatórios, mesmo sem usar o next, é por eles que o Express reconhece um middleware de erro.

    // Erro previsto, lançado pela aplicação com AppError.
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            error: { code: err.code, message: err.message, details: err.details },
        });
    }

    // JSON malformado no corpo da requisição, lançado pelo express.json().
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: { code: 'INVALID_JSON', message: 'O corpo da requisição não é um JSON válido.' },
        });
    }

    // Erro inesperado: o detalhe fica só no terminal, não é exibido ao usuário.
    console.error(err);

    return res.status(500).json({
        error: { code: 'INTERNAL_ERROR', message: 'Erro interno do servidor.' },
    });

}