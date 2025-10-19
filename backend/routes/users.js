import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

// GET /api/users
router.get('/', async (req, res) => {
  const { rows } = await db().query('SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC LIMIT 100');
  res.json(rows);
});

// POST /api/users
router.post('/', async (req, res) => {
  const { email, name, password } = req.body;
  if (!email || !name || !password) return res.status(400).json({ message: 'email, name, password required' });
  const { rows } = await db().query(
    `INSERT INTO users (email, name, password_hash)
     VALUES ($1, $2, crypt($3, gen_salt('bf')))
     RETURNING id, email, name, role, created_at`,
    [email, name, password]
  );
  res.status(201).json(rows[0]);
});

export default router;
