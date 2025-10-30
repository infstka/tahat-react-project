import { Router } from 'express';
import { connect } from '../utils.js';

const router = Router();

router.get('/', async (req, res) => 
    {
        const connection = await connect();
        try {
            const [rows] = await connection.execute('SELECT * FROM History ORDER BY created_at DESC LIMIT 50');
            const sortedRows = rows.reverse();
            res.json(sortedRows);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Get sessions error' });
        } finally {
            await connection.end();
        }
    }
);

export default router;
