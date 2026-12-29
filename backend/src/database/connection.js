import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

export const pool = mysql.createPool({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    timezone: 'Z',
    allowPublicKeyRetrieval: env.db.allowPublicKeyRetrieval,
});

// Cada nova conexão do pool passa a usar UTC, inclusive para NOW() e CURRENT_TIMESTAMP.
pool.on('connection', (connection) => {
    connection.query("SET time_zone = '+00:00'");
});