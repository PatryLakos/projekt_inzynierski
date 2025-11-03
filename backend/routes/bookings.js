import { Router } from 'express';
import { db } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// POST /api/bookings (authenticated)
router.post('/', auth, async (req, res) => {
  try {
    const { offer_id, start_date, end_date, guests = 1 } = req.body;
    const user_id = req.user.id; // from auth middleware
    if (!offer_id || !user_id || !start_date || !end_date) {
      return res.status(400).json({ message: 'offer_id, start_date, end_date required' });
    }
    if (new Date(start_date) > new Date(end_date)) {
      return res.status(400).json({ message: 'invalid dates' });
    }

    const pool = db();

    // check offer exists
    const { rows: offerRows } = await pool.query('SELECT price FROM offers WHERE id=$1', [offer_id]);
    if (!offerRows[0]) return res.status(404).json({ message: 'offer not found' });

    // check availability (any overlapping non-cancelled booking blocks)
    const { rows: conflict } = await pool.query(
      `SELECT 1 FROM bookings WHERE offer_id=$1 AND status!='cancelled' 
       AND NOT ($3 < start_date OR $2 > end_date) LIMIT 1`,
      [offer_id, start_date, end_date]
    );
    if (conflict.length) return res.status(409).json({ message: 'offer not available for given dates' });

    // calculate total price (simple nights * price)
    const nights = Math.max(1, Math.round((new Date(end_date) - new Date(start_date)) / (1000*60*60*24)));
    const pricePerNight = Number(offerRows[0].price) || 0;
    const total = Number((pricePerNight * nights * Number(guests)).toFixed(2));

    const insert = await pool.query(
      `INSERT INTO bookings (offer_id, user_id, start_date, end_date, guests, total_price, status)
       VALUES ($1,$2,$3,$4,$5,$6,'pending') RETURNING *`,
      [offer_id, user_id, start_date, end_date, guests, total]
    );

    res.status(201).json(insert.rows[0]);
  } catch (err) {
    console.error('POST /api/bookings error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// GET /api/bookings?offer_id=...&user_id=...
router.get('/', async (req, res) => {
  try {
    const { offer_id, user_id, limit = 100 } = req.query;
    const pool = db();
    const conditions = [];
    const params = [];
    let idx = 1;

    if (offer_id) {
      conditions.push(`offer_id = $${idx++}`);
      params.push(offer_id);
    }
    if (user_id) {
      conditions.push(`user_id = $${idx++}`);
      params.push(user_id);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const q = `
      SELECT id, offer_id, user_id, start_date, end_date, guests, total_price, status, created_at, updated_at
      FROM bookings
      ${where}
      ORDER BY created_at DESC
      LIMIT $${idx}
    `;
    params.push(Math.min(1000, Math.max(1, Number(limit))));

    const { rows } = await pool.query(q, params);
    res.json(rows);
  } catch (err) {
    console.error('GET /api/bookings error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// Zwraca rezerwacje zalogowanego użytkownika
router.get('/mine', auth, async (req, res) => {
  try {
    const userId = req.user.id; // zakładam, że middleware auth ustawia req.user.id (UUID)
    const { rows } = await db.query(
      `
      SELECT
        b.id,
        b.offer_id,
        b.start_date,
        b.end_date,
        b.guests,
        b.total_price,
        b.status,
        b.created_at,
        o.title,
        o.location,
        o.price AS offer_price,
        o.currency AS offer_currency,
        o.images
      FROM bookings b
      JOIN offers o ON o.id = b.offer_id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC
      `,
      [userId]
    );
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to load your bookings' });
  }
});

export default router;