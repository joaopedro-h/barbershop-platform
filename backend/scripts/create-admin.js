import { createInterface } from 'node:readline/promises';
import argon2 from 'argon2';
import { pool } from '../src/database/connection.js';
import { logger } from '../src/config/logger.js';

/**
 * Cria o administrador da plataforma (users.is_platform_admin = TRUE).
 * Como não existe cadastro aberto, é assim que o primeiro usuário passa a existir.
 * Uso: npm run create-admin
 */

// Interface para criar o usuário no terminal.
const terminal = createInterface({ input: process.stdin, output: process.stdout });

try {
    const name = (await terminal.question('Nome: ')).trim();
    const email = (await terminal.question('E-mail: ')).trim().toLowerCase();
    const password = await terminal.question('Senha (mínimo 8 caracteres): ');

    if (!name || !email.includes('@') || password.length < 8) {
        logger.error('Dados inválidos: informe o nome, um e-mail válido e uma senha com pelo menos 8 caracteres.');
        process.exitCode = 1;
    } else {
        const passwordHash = await argon2.hash(password); // Guarda somente o hash na variável "passwordHash", e não a senha.

        const [result] = await pool.query(
            'INSERT INTO users (name, email, password_hash, is_platform_admin) VALUES (?, ?, ?, TRUE)',
            [name, email, passwordHash],
        );

        logger.info(`Administrador criado com o id: ${result.insertId}.`);
    }
} catch (err) {
    // ER_DUP_ENTRY: Recusa um e-mail repetido por devido ao UNIQUE.
    if (err.code === 'ER_DUP_ENTRY') {
        logger.error('Já existe um usuário com este e-mail.');
    } else {
        logger.error(err, 'Não foi possível criar o administrador.');
    }
    process.exitCode = 1;
} finally {
    terminal.close();  // Encerra as perguntas do terminal.
    await pool.end();  // Fecha as conexões com banco, para o script terminar.
}