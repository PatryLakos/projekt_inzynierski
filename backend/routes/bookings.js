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

    // check offer exists and load constraints
    const { rows: offerRows } = await pool.query(
      'SELECT price, start_date as o_start, end_date as o_end, capacity, active FROM offers WHERE id=$1',
      [offer_id]
    );
    if (!offerRows[0]) return res.status(404).json({ message: 'offer not found' });
    const offer = offerRows[0];

    if (offer.active === false) {
      return res.status(400).json({ message: 'offer is not active' });
    }

    // Enforce fixed dates if defined on offer
    const norm = (d) => {
      try { return new Date(d).toISOString().slice(0,10); } catch { return String(d); }
    };
    const reqStart = norm(start_date);
    const reqEnd = norm(end_date);
    if (offer.o_start) {
      const fixedStart = norm(offer.o_start);
      if (reqStart !== fixedStart) {
        return res.status(400).json({ message: 'start_date must equal offer start_date' });
      }
    }
    if (offer.o_end) {
      const fixedEnd = norm(offer.o_end);
      if (reqEnd !== fixedEnd) {
        return res.status(400).json({ message: 'end_date must equal offer end_date' });
      }
    }

    // Enforce capacity if present
    if (offer.capacity && Number(guests) > Number(offer.capacity)) {
      return res.status(400).json({ message: 'guests exceed offer capacity' });
    }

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
    const pool = db();
    const { rows } = await pool.query(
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