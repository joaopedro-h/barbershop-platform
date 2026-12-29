import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { env } from '../src/config/env.js';
import { logger } from '../src/config/logger.js';

/**
 * Executa as migrações pendentes, em ordem, e registra cada uma na tabela schema_migrations.
 * Para na primeira falha: as migrações seguintes não são executadas.
 * Uso: npm run migrate no terminal
 */

const migrationsDir = path.join(import.meta.dirname, '..', 'src', 'database', 'migrations');

// Conexão própria do script: só ela aceita vários comandos SQL por vez (multipleStatements).
const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    allowPublicKeyRetrieval: env.db.allowPublicKeyRetrieval,
    multipleStatements: true,
});

await connection.query("SET time_zone = '+00:00'"); // O script também trabalha em UTC.

try {
    // Tabela de controle: guarda o nome de cada migração já executada.
    await connection.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            name VARCHAR(255) PRIMARY KEY,
            executed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `);

    const [rows] = await connection.query('SELECT name FROM schema_migrations');
    const executed = new Set(rows.map((row) => row.name));

    // Arquivos .sql da pasta, em ordem pelo número do nome (001, 002..).
    const files = (await readdir(migrationsDir)).filter((file) => file.endsWith('.sql')).sort();
    const pending = files.filter((file) => !executed.has(file));

    if (pending.length === 0) {
        logger.info('Nenhuma migração pendente.');
    }

    for (const file of pending) {
        const sql = await readFile(path.join(migrationsDir, file), 'utf8');

        await connection.query(sql);
        await connection.query('INSERT INTO schema_migrations (name) VALUES (?)', [file]);

        logger.info(`Migração executada: ${file}`);
    }
} catch (err) {
    logger.error(err, 'Falha ao executar as migrações. As seguintes não foram executadas.');
    process.exitCode = 1; // Avisa ao terminal que o comando terminou com erro.
} finally {
    await connection.end(); // Fecha a conexão, com ou sem erro, para o script terminar.
}