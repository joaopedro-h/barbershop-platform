import { Router } from 'express';
import { pool } from '../database/connection.js';
import { AppError } from '../shared/errors/app-error.js';

const router = Router();

router.get('/health', async (req, res) => {

    try {
        
        await pool.query('SELECT 1');

    } catch (err) {

        req.log.error(err);

        throw new AppError('Banco de dados indisponível.', 503, 'DATABASE_UNAVAILABLE');
    }

    res.json({ data: { status: 'ok', database: 'ok' } });
    
});

export default router;