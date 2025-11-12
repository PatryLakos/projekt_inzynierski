import jwt from 'jsonwebtoken';
import { db } from '../db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'change_me';

export async function auth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ message: 'missing token' });
    const token = authHeader.slice(7);
    const payload = jwt.verify(token, JWT_SECRET);
    // optional: fetch user
    const { rows } = await db().query('SELECT id, email, name, role FROM users WHERE id=$1 LIMIT 1', [payload.id]);
    if (!rows[0]) return res.status(401).json({ message: 'invalid token' });
    req.user = rows[0];
    next();
  } catch (err) {
    if (err && err.name === 'TokenExpiredError') {
      // nie zalewajmy logów przy wygasłym tokenie
      return res.status(401).json({ message: 'token expired', code: 'TOKEN_EXPIRED' });
    }
    console.error('auth middleware error:', err);
    return res.status(401).json({ message: 'invalid token', code: 'TOKEN_INVALID' });
  }
}