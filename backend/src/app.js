import express from 'express';
import routes from './routes/index.js';

import { notFound } from './shared/middlewares/not-found.js';
import { errorHandler } from './shared/middlewares/error-handler.js';

import { httpLogger } from './shared/middlewares/http-logger.js';
import helmet from 'helmet';

const app = express();

app.use(httpLogger); // Registra cada requisição no terminal.
app.use(helmet()); // Adiciona os cabeçalhos de segurança em todas as respostas da aplicação.
app.use(express.json()); // Lê o corpo (body) da requisição em JSON.
app.use('/api/v1', routes); // Todas as rotas da aplicação começam com /api/v1.
app.use(notFound); // Se nenhuma rota respondeu, cai aqui na função "notFound" (404).
app.use(errorHandler); // Trata todos os erros, tem que ser o último middleware registrado no app.js.

export default app;