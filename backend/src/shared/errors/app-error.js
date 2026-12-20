/**
 * Molde dos erros previstos da aplicação.
 * O errorHandler usa estes dados para montar a resposta.
*/

export class AppError extends Error {

    constructor(message, statusCode, code, details) {
        
        super(message); //Texto exibido ao usuário.
        this.statusCode = statusCode; // Status HTTP, ex: 404.
        this.code = code; // Código usado pelo frontend, ex: 'NOT_FOUND'.
        this.details = details; // Opcional: campos inválidos.

    }

}