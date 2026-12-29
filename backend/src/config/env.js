// Função "required" lê uma variável obrigatória do .env e interrompe a aplicação se ela estiver faltando.
function required(name) {
    const value = process.env[name];

    if (value === undefined || value === '') {
        throw new Error(`A variável ${name} está ausente no .env`);
    }

    return value;
}

const port = Number(required('PORT'));

if (!Number.isInteger(port)) {
    throw new Error('A variável PORT está inválida no .env');
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port,
  db: {
        host: required('DB_HOST'),
        port: Number(process.env.DB_PORT ?? 3306),
        user: required('DB_USER'),
        password: process.env.DB_PASSWORD ?? '',
        database: required('DB_NAME'),
        allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
    },
};