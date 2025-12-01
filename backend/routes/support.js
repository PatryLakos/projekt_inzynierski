import { Router } from 'express';
import { db } from '../db.js';
import { auth } from '../middleware/auth.js';
import requireAdmin from '../middleware/requireAdmin.js';

const router = Router();

// POST /api/support
router.post('/', auth, async (req, res) => {
  try {
    const { email, message } = req.body || {};
    const e = String(email || '').trim(); // informational only
    const m = String(message || '').trim();
    if (!e || !e.includes('@')) return res.status(400).json({ message: 'Podaj poprawny adres email' });
    if (!m || m.length < 10) return res.status(400).json({ message: 'Wiadomość musi mieć co najmniej 10 znaków' });

    const pool = db();
    const userId = req.user?.id;
    const { rows } = await pool.query(
      `INSERT INTO support_questions (user_id, email, message, status)
       VALUES ($1, $2, $3, 'new')
       RETURNING id, user_id, email, message, status, created_at`,
      [userId, e, m]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /api/support error:', err);
    return res.status(500).json({ message: 'internal server error' });
  }
});

export default router;

// ADMIN: list support questions
router.get('/', auth, requireAdmin, async (req, res) => {
  try {
    const pool = db();
    const { rows } = await pool.query(
      `SELECT id, email, message, status, admin_notes, created_at, updated_at
       FROM support_questions
       ORDER BY created_at DESC
       LIMIT 500`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/support error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// ADMIN: update status / admin_notes
router.patch('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ message: 'invalid id' });
    const { status, admin_notes } = req.body || {};
    const pool = db();

    const allowed = ['new','in_progress','answered','closed'];
    const nextStatus = status && allowed.includes(String(status)) ? String(status) : undefined;
    const notes = typeof admin_notes === 'string' ? admin_notes : undefined;

    if (!nextStatus && typeof notes === 'undefined') {
      return res.status(400).json({ message: 'no changes supplied' });
    }

    const fields = [];
    const params = [];
    let i = 1;
    if (nextStatus) { fields.push(`status = $${i++}`); params.push(nextStatus); }
    if (typeof notes !== 'undefined') { fields.push(`admin_notes = $${i++}`); params.push(notes); }

    const { rows } = await pool.query(
      `UPDATE support_questions SET ${fields.join(', ')}, updated_at = now() WHERE id = $${i} RETURNING id, email, message, status, admin_notes, created_at, updated_at`,
      [...params, id]
    );
    if (!rows.length) return res.status(404).json({ message: 'not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('PATCH /api/support/:id error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// USER: list own questions by email
router.get('/mine', auth, async (req, res) => {
  try {
    const pool = db();
    const userId = req.user?.id;
    if (!userId) return res.status(400).json({ message: 'missing user id' });
    const { rows } = await pool.query(
      `SELECT id, user_id, email, message, status, admin_notes, created_at, updated_at
       FROM support_questions
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 200`,
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/support/mine error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});