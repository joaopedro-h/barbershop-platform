import express from 'express';
import routes from './routes/index.js';
import { notFound } from './shared/middlewares/not-found.js';
import { errorHandler } from './shared/middlewares/error-handler.js';

const app = express();

app.use(express.json());
app.use('/api/v1', routes);
app.use(notFound);
app.use(errorHandler);

export default app;