import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isoDateRe = /^\d{4}-\d{2}-\d{2}$/;

// GET /api/offers?limit=100
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(500, Math.max(1, parseInt(req.query.limit || '100', 10)));
    const pool = db();
    const { rows } = await pool.query(
      `SELECT id, title, description, location, price, currency, start_date, end_date, capacity, host_user_id, images, active, created_at, updated_at
       FROM offers
       ORDER BY start_date ASC
       LIMIT $1`,
      [limit]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/offers error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// POST /api/offers
router.post('/', async (req, res) => {
  try {
    const {
      title,
      description = null,
      location,
      price,
      currency = 'PLN',
      start_date,
      end_date,
      capacity = 1,
      host_user_id = null,
      images = [],
      active = true,
    } = req.body;

    if (!title || !location || price === undefined || !start_date || !end_date) {
      return res.status(400).json({ message: 'title, location, price, start_date, end_date required' });
    }

    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ message: 'price must be a non-negative number' });
    }

    const parsedCapacity = parseInt(capacity, 10);
    if (Number.isNaN(parsedCapacity) || parsedCapacity < 1) {
      return res.status(400).json({ message: 'capacity must be integer >= 1' });
    }

    if (!isoDateRe.test(start_date) || !isoDateRe.test(end_date)) {
      return res.status(400).json({ message: 'dates must be ISO YYYY-MM-DD' });
    }
    if (new Date(start_date) > new Date(end_date)) {
      return res.status(400).json({ message: 'start_date must be before or equal to end_date' });
    }

    if (host_user_id !== null && typeof host_user_id === 'string' && !uuidRe.test(host_user_id)) {
      return res.status(400).json({ message: 'host_user_id must be UUID or null' });
    }

    // ensure images is array
    const imgs = Array.isArray(images) ? images : [];

    const pool = db();
    const insertSql = `
      INSERT INTO offers
        (title, description, location, price, currency, start_date, end_date, capacity, host_user_id, images, active)
      VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11)
      RETURNING id, title, description, location, price, currency, start_date, end_date, capacity, host_user_id, images, active, created_at;
    `;
    const params = [
      title,
      description,
      location,
      parsedPrice,
      currency,
      start_date,
      end_date,
      parsedCapacity,
      host_user_id,
      JSON.stringify(imgs),
      active,
    ];

    const { rows } = await pool.query(insertSql, params);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /api/offers error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

export default router;