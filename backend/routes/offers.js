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
      `SELECT id, title, description, location, price, currency, board,
              rating, image, images, lat, lon, amenities, attractions, reviews,
              start_date, end_date, capacity, host_user_id, active, created_at, updated_at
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
      board = null,
      rating = 4.0,
      image = null,
      lat = null,
      lon = null,
      amenities = [],
      attractions = [],
      reviews = [],
      start_date,
      end_date,
      capacity = 1,
      host_user_id = null,
      active = true,
    } = req.body;

    if (!title || !location || price === undefined) {
      return res.status(400).json({ message: 'title, location, price required' });
    }

    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ message: 'price must be a non-negative number' });
    }

    const parsedCapacity = parseInt(capacity, 10);
    if (Number.isNaN(parsedCapacity) || parsedCapacity < 1) {
      return res.status(400).json({ message: 'capacity must be integer >= 1' });
    }

    if (start_date || end_date) {
      if ((start_date && !isoDateRe.test(start_date)) || (end_date && !isoDateRe.test(end_date))) {
        return res.status(400).json({ message: 'dates must be ISO YYYY-MM-DD' });
      }
      if (start_date && end_date && new Date(start_date) > new Date(end_date)) {
        return res.status(400).json({ message: 'start_date must be before or equal to end_date' });
      }
    }

    if (host_user_id !== null && typeof host_user_id === 'string' && !uuidRe.test(host_user_id)) {
      return res.status(400).json({ message: 'host_user_id must be UUID or null' });
    }

    const allowedBoards = ['BB','HB','FB','AI','UAI'];
    if (board !== null && board !== '' && !allowedBoards.includes(String(board))) {
      return res.status(400).json({ message: 'board must be one of BB, HB, FB, AI, UAI or null' });
    }

  // ensure json arrays
  const imgs = Array.isArray(req.body.images) ? req.body.images : [];
  const amen = Array.isArray(amenities) ? amenities : [];
  const attr = Array.isArray(attractions) ? attractions : [];
  const revs = Array.isArray(reviews) ? reviews : [];

    const pool = db();
    const insertSql = `
      INSERT INTO offers
        (title, description, location, price, currency, board, rating, image, images, lat, lon, amenities, attractions, reviews,
         start_date, end_date, capacity, host_user_id, active)
      VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12::jsonb,$13::jsonb,$14::jsonb,
         $15,$16,$17,$18,$19)
      RETURNING id, title, description, location, price, currency, board, rating, image, images, lat, lon, amenities, attractions, reviews,
                start_date, end_date, capacity, host_user_id, active, created_at;
    `;
    const params = [
      title,
      description,
      location,
      parsedPrice,
      currency,
      board || null,
      Number(rating) || 0,
      image,
      JSON.stringify(imgs),
      lat === null ? null : Number(lat),
      lon === null ? null : Number(lon),
      JSON.stringify(amen),
      JSON.stringify(attr),
      JSON.stringify(revs),
      start_date || null,
      end_date || null,
      parsedCapacity,
      host_user_id,
      active,
    ];

    const { rows } = await pool.query(insertSql, params);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /api/offers error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// GET /api/offers/:id
router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'invalid id' });
    }
    const pool = db();
    const { rows } = await pool.query(
      `SELECT id, title, description, location, price, currency, board,
              rating, image, images, lat, lon, amenities, attractions, reviews,
              start_date, end_date, capacity, host_user_id, active, created_at, updated_at
       FROM offers WHERE id=$1 LIMIT 1`,
      [id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'offer not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('GET /api/offers/:id error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

export default router;