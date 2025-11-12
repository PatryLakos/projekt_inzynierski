import { Router } from 'express';
import { db } from '../db.js';
import jwt from 'jsonwebtoken';

const router = Router();

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const JWT_SECRET = process.env.JWT_SECRET || 'change_me';

// GET /api/users
router.get('/', async (req, res) => {
  try {
    const { rows } = await db().query(
      'SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC LIMIT 100'
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/users error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// POST /api/users (register)
router.post('/', async (req, res) => {
  try {
    const { email, name, password } = req.body;
    if (!email || !name || !password) return res.status(400).json({ message: 'email, name, password required' });
    if (!emailRe.test(email)) return res.status(400).json({ message: 'invalid email format' });
    if (typeof password !== 'string' || password.length < 6) return res.status(400).json({ message: 'password too short (min 6 chars)' });

    const { rows } = await db().query(
      `INSERT INTO users (email, name, password_hash)
       VALUES ($1, $2, crypt($3, gen_salt('bf')))
       RETURNING id, email, name, role, created_at`,
      [email, name, password]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err && err.code === '23505') return res.status(409).json({ message: 'email already exists' });
    console.error('POST /api/users error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// POST /api/users/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email and password required' });

    // verify password using crypt()
    const { rows } = await db().query(
      `SELECT id, email, name, role, created_at
       FROM users
       WHERE email = $1 AND password_hash = crypt($2, password_hash)
       LIMIT 1`,
      [email, password]
    );

    if (!rows[0]) return res.status(401).json({ message: 'invalid credentials' });

    const user = rows[0];
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } catch (err) {
    console.error('POST /api/users/login error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// GET /api/users/me
router.get('/me', async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ message: 'missing token' });
    const token = auth.slice(7);
    const payload = jwt.verify(token, JWT_SECRET);
    // optional: re-fetch user from DB to ensure still exists
    const { rows } = await db().query('SELECT id, email, name, role, created_at FROM users WHERE id=$1 LIMIT 1', [payload.id]);
    if (!rows[0]) return res.status(401).json({ message: 'invalid token' });
    res.json(rows[0]);
  } catch (err) {
    if (err && err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'token expired', code: 'TOKEN_EXPIRED' });
    }
    console.error('GET /api/users/me error:', err);
    res.status(401).json({ message: 'invalid token', code: 'TOKEN_INVALID' });
  }
});

export default router;
