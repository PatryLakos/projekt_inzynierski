import { Router } from 'express';
import { db } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// POST /api/bookings (authenticated)
router.post('/', auth, async (req, res) => {
  try {
    const { offer_id, guests = 1, departure_id = null, board = null, transport = null, departure_city = null } = req.body;
    const user_id = req.user.id; // from auth middleware
    if (!offer_id || !user_id) return res.status(400).json({ message: 'offer_id required' });
    if (!departure_id) return res.status(400).json({ message: 'departure_id is required' });

    const pool = db();

    // check offer exists and load constraints
    const { rows: offerRows } = await pool.query(
      'SELECT id, price, capacity, active FROM offers WHERE id=$1',
      [offer_id]
    );
    if (!offerRows[0]) return res.status(404).json({ message: 'offer not found' });
    const offer = offerRows[0];

    if (offer.active === false) {
      return res.status(400).json({ message: 'offer is not active' });
    }

    let effStart = null;
    let effEnd = null;
    let pricePerUnit = Number(offer.price) || 0; // legacy fallback (per-night)
    let priceMode = 'per-night';

    // Load departure (required now)
    const { rows: depRows } = await pool.query(
      `SELECT id, offer_id, departure_date, return_date, price_per_person, origin_city, transport
       FROM offer_departures WHERE id=$1 AND offer_id=$2`,
      [departure_id, offer_id]
    );
    const dep = depRows[0];
    if (!dep) return res.status(404).json({ message: 'departure not found for this offer' });
    effStart = dep.departure_date;
    effEnd = dep.return_date || dep.departure_date; // one-day if no return
    pricePerUnit = Number(dep.price_per_person) || 0; // per person for whole trip
    priceMode = 'per-person';
    // default filling if not provided
    const depCity = departure_city || dep.origin_city || null;
    const depTransport = transport || dep.transport || null;

    if (!effStart || !effEnd) return res.status(400).json({ message: 'invalid departure dates' });
    if (new Date(effStart) > new Date(effEnd)) {
      return res.status(400).json({ message: 'invalid dates' });
    }

    // No fixed offer dates anymore; departures-only

    // Enforce capacity if present
    if (offer.capacity && Number(guests) > Number(offer.capacity)) {
      return res.status(400).json({ message: 'guests exceed offer capacity' });
    }

    // check availability (any overlapping non-cancelled booking blocks)
    const { rows: conflict } = await pool.query(
      `SELECT 1 FROM bookings WHERE offer_id=$1 AND departure_id=$2 AND status!='cancelled' LIMIT 1`,
      [offer_id, departure_id]
    );
    if (conflict.length) return res.status(409).json({ message: 'offer not available for given dates' });

    // calculate total price
    let total = 0;
    if (priceMode === 'per-person') {
      total = Number((pricePerUnit * Number(guests)).toFixed(2));
    } else {
      const nights = Math.max(1, Math.round((new Date(effEnd) - new Date(effStart)) / (1000*60*60*24)));
      total = Number((pricePerUnit * nights * Number(guests)).toFixed(2));
    }

    const insert = await pool.query(
      `INSERT INTO bookings (offer_id, user_id, start_date, end_date, guests, total_price, status, departure_id, board, transport, departure_city)
       VALUES ($1,$2,$3,$4,$5,$6,'pending',$7,$8,$9,$10) RETURNING *`,
      [offer_id, user_id, effStart, effEnd, guests, total, departure_id, board, depTransport, depCity]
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