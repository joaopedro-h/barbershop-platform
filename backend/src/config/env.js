const port = Number(process.env.PORT);

if (!Number.isInteger(port)) {
  throw new Error('A variável PORT está ausente ou inválida no .env');
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port,
};