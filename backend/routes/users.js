import { Router } from 'express';
import { db } from '../db.js';
import jwt from 'jsonwebtoken';
import { auth } from '../middleware/auth.js';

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

// GET /api/users/me/favorites (auth) -> list of favorited offers
router.get('/me/favorites', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const pool = db();
    const { rows } = await pool.query(
      `SELECT o.id, o.title, o.location, o.image, o.images, o.rating AS hotel_rating,
              COALESCE(od.board, oe.board) AS board,
              COALESCE(od.price_per_person, oe.price_per_person) AS price,
              COALESCE(od.currency, oe.currency) AS currency,
              o.default_departure_id,
              TRUE AS is_favorite
       FROM favorites_offers f
       JOIN offers o ON o.id = f.offer_id
       LEFT JOIN offer_departures od ON od.id = o.default_departure_id
       LEFT JOIN LATERAL (
         SELECT d.board, d.price_per_person, d.currency
         FROM offer_departures d
         WHERE d.offer_id = o.id
         ORDER BY d.departure_date ASC
         LIMIT 1
       ) oe ON TRUE
       WHERE f.user_id = $1
       ORDER BY f.created_at DESC
       LIMIT 500`,
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/users/me/favorites error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// PATCH /api/users/me/password (requires auth)
router.patch('/me/password', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { current_password, new_password } = req.body || {};
    if (!current_password || !new_password) {
      return res.status(400).json({ message: 'current_password and new_password required' });
    }
    if (typeof new_password !== 'string' || new_password.length < 6) {
      return res.status(400).json({ message: 'new_password too short (min 6 chars)' });
    }
    // verify current password
    const { rows } = await db().query(
      `SELECT id FROM users WHERE id=$1 AND password_hash = crypt($2, password_hash) LIMIT 1`,
      [userId, current_password]
    );
    if (!rows[0]) return res.status(401).json({ message: 'invalid current password' });
    // update new password
    await db().query(
      `UPDATE users SET password_hash = crypt($1, gen_salt('bf')), updated_at = NOW() WHERE id=$2`,
      [new_password, userId]
    );
    res.json({ message: 'password updated' });
  } catch (err) {
    console.error('PATCH /api/users/me/password error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// DELETE /api/users/me (self account removal)
router.delete('/me', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    // Prevent deleting last admin
    if (req.user.role === 'admin') {
      const { rows: adminCount } = await db().query('SELECT COUNT(*)::int AS c FROM users WHERE role=\'admin\'');
      if (adminCount[0].c <= 1) {
        return res.status(409).json({ message: 'cannot delete: you are the last admin' });
      }
    }
    // Attempt delete; if FK violation return conflict
    try {
      const { rowCount } = await db().query('DELETE FROM users WHERE id=$1', [userId]);
      if (!rowCount) return res.status(404).json({ message: 'user not found' });
    } catch (err) {
      if (err.code === '23503') {
        return res.status(409).json({ message: 'cannot delete: existing related records (bookings/reviews). Remove them first.' });
      }
      throw err;
    }
    return res.status(204).end();
  } catch (err) {
    console.error('DELETE /api/users/me error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

export default router;
