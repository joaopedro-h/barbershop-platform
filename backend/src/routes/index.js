import { Router } from 'express';
import { AppError } from '../shared/errors/app-error.js';

const router = Router();

router.get('/health', (req, res) => {

    console.log('Rota /health acessada.');

    res.json({ data: { status: 'ok' } });
    
});

export default router;