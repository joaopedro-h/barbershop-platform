import { randomUUID } from 'node:crypto';
import pinoHttp from 'pino-http';
import { logger } from '../../config/logger.js';

/**
 * Registra um log para cada requisição que chega ao servidor.
 * Também cria o req.log, usado para registrar logs durante a requisição.
 * Deve ser o primeiro middleware do app.js, para registrar todas as requisições.
*/

export const httpLogger = pinoHttp({
    logger, // Instância do logger usada para registrar os logs.
    genReqId: () => randomUUID(), // Gera um ID único para cada requisição.
    customLogLevel: (req, res, err) => { // Define o nível do log pelo status da resposta.
        if (err || res.statusCode >= 500) return 'error'; 
        if (res.statusCode >= 400) return 'warn'; 
        return 'info';
    },
    serializers: {  // Define quais dados aparecem no log.
        req: (req) => ({ id: req.id, method: req.method, url: req.url }), // Da requisição: ID, método e endereço.
        res: (res) => ({ statusCode: res.statusCode }), // Da resposta: só o status. Os cabeçalhos ficam de fora, porque podem ter tokens.
    },
});