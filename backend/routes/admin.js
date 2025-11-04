import express from 'express';
import { db } from '../db.js';
import { auth } from '../middleware/auth.js';
import requireAdmin from '../middleware/requireAdmin.js';

const router = express.Router();

// Users list
router.get('/users', auth, requireAdmin, async (_req, res) => {
  const { rows } = await db().query(
    `SELECT id, email, name, role, created_at
     FROM users
     ORDER BY created_at DESC`
  );
  res.json(rows);
});

// Offers list
router.get('/offers', auth, requireAdmin, async (_req, res) => {
  const { rows } = await db().query(
    `SELECT id, title, location, price, currency, board, start_date, end_date,
            capacity, host_user_id, active, images, created_at, updated_at
     FROM offers
     ORDER BY created_at DESC`
  );
  res.json(rows);
});

// Update offer (admin)
router.put('/offers/:id', auth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'invalid id' });
    }

    const pool = db();
    const { rows: existRows } = await pool.query('SELECT * FROM offers WHERE id=$1', [id]);
    if (!existRows[0]) return res.status(404).json({ message: 'offer not found' });
    const prev = existRows[0];

    const body = req.body || {};

    const fields = {};
    const setIfProvided = (key, transform = (v) => v) => {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        fields[key] = transform(body[key]);
      }
    };

    setIfProvided('title', (v) => (v == null ? prev.title : String(v)));
    setIfProvided('description', (v) => (v === undefined ? prev.description : v));
    setIfProvided('location', (v) => (v == null ? prev.location : String(v)));
    setIfProvided('price', (v) => (v === undefined ? prev.price : Number(v)));
    setIfProvided('currency', (v) => (v === undefined ? prev.currency : String(v)));
  setIfProvided('rating', (v) => (v === undefined ? prev.rating : Number(v)));
  setIfProvided('board', (v) => (v === undefined ? prev.board : (v || null)));
    setIfProvided('image', (v) => (v === undefined ? prev.image : (v || null)));
    setIfProvided('images', (v) => (Array.isArray(v) ? v : []));
    setIfProvided('lat', (v) => (v === undefined ? prev.lat : (v === null || v === '' ? null : Number(v))));
    setIfProvided('lon', (v) => (v === undefined ? prev.lon : (v === null || v === '' ? null : Number(v))));
    setIfProvided('amenities', (v) => (Array.isArray(v) ? v : []));
    setIfProvided('attractions', (v) => (Array.isArray(v) ? v : []));
    setIfProvided('reviews', (v) => (Array.isArray(v) ? v : []));
    setIfProvided('start_date', (v) => (v || null));
    setIfProvided('end_date', (v) => (v || null));
    setIfProvided('capacity', (v) => (v === undefined ? prev.capacity : parseInt(v, 10)));
    setIfProvided('active', (v) => (v === undefined ? prev.active : !!v));

    // validations
    if (fields.price != null && (Number.isNaN(fields.price) || fields.price < 0)) {
      return res.status(400).json({ message: 'price must be a non-negative number' });
    }
    if (fields.capacity != null && (Number.isNaN(fields.capacity) || fields.capacity < 1)) {
      return res.status(400).json({ message: 'capacity must be integer >= 1' });
    }
    const iso = /^\d{4}-\d{2}-\d{2}$/;
    const hasStart = Object.prototype.hasOwnProperty.call(fields, 'start_date');
    const hasEnd = Object.prototype.hasOwnProperty.call(fields, 'end_date');
    const start = hasStart ? fields.start_date : prev.start_date;
    const end = hasEnd ? fields.end_date : prev.end_date;
    if (start && !iso.test(start)) return res.status(400).json({ message: 'start_date must be ISO YYYY-MM-DD' });
    if (end && !iso.test(end)) return res.status(400).json({ message: 'end_date must be ISO YYYY-MM-DD' });
    if (start && end && new Date(start) > new Date(end)) {
      return res.status(400).json({ message: 'start_date must be before or equal to end_date' });
    }

  const sets = [];
    const vals = [];
    let i = 1;
    const push = (col, val, cast = '') => {
      sets.push(`${col} = $${i}${cast}`);
      vals.push(val);
      i += 1;
    };

    // validate board if provided
    if (Object.prototype.hasOwnProperty.call(fields, 'board') && fields.board) {
      const allowed = ['BB','HB','FB','AI','UAI'];
      if (!allowed.includes(String(fields.board))) {
        return res.status(400).json({ message: 'board must be one of BB, HB, FB, AI, UAI or null' });
      }
    }

    for (const [k, v] of Object.entries(fields)) {
      switch (k) {
        case 'images':
        case 'amenities':
        case 'attractions':
        case 'reviews':
          push(k, JSON.stringify(v), '::jsonb');
          break;
        default:
          push(k, v);
      }
    }

    if (!sets.length) return res.json(prev); // nothing to update

    const sql = `UPDATE offers SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${i} RETURNING *`;
    vals.push(id);
    const { rows } = await pool.query(sql, vals);
    res.json(rows[0]);
  } catch (err) {
    console.error('PUT /api/admin/offers/:id error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// Delete offer (admin)
router.delete('/offers/:id', auth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'invalid id' });
    }
    const pool = db();
    const { rows } = await pool.query('DELETE FROM offers WHERE id=$1 RETURNING id', [id]);
    if (!rows[0]) return res.status(404).json({ message: 'offer not found' });
    return res.status(204).end();
  } catch (err) {
    // FK violation
    if (err && err.code === '23503') {
      return res.status(409).json({ message: 'Nie można usunąć: istnieją powiązane rekordy (np. rezerwacje). Anuluj je albo ustaw ofertę jako nieaktywną.' });
    }
    console.error('DELETE /api/admin/offers/:id error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// Bookings list (z join)
router.get('/bookings', auth, requireAdmin, async (_req, res) => {
  const { rows } = await db().query(
    `SELECT
        b.id, b.offer_id, b.user_id, b.start_date, b.end_date, b.guests,
        b.total_price, b.status, b.created_at, b.updated_at,
        u.email AS user_email,
        o.title AS offer_title, o.location AS offer_location
     FROM bookings b
     JOIN users u ON u.id = b.user_id
     JOIN offers o ON o.id = b.offer_id
     ORDER BY b.created_at DESC`
  );
  res.json(rows);
});

export default router;