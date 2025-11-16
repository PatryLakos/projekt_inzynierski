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
      `SELECT o.id, o.title, o.description, o.location,
              o.rating AS hotel_rating, o.image, o.images, o.lat, o.lon, o.amenities, o.attractions,
              o.capacity, o.host_user_id, o.active, o.default_departure_id, o.created_at, o.updated_at,
              COALESCE(od.departure_date, oe.departure_date) AS default_departure_date,
              COALESCE(od.return_date, oe.return_date) AS default_return_date,
              COALESCE(od.origin_city, oe.origin_city) AS default_origin_city,
              COALESCE(od.transport, oe.transport) AS default_transport,
              COALESCE(od.board, oe.board) AS board,
              COALESCE(od.price_per_person, oe.price_per_person) AS price,
              COALESCE(od.currency, oe.currency) AS currency,
              rv.reviews_avg, rv.reviews_count
       FROM offers o
       LEFT JOIN offer_departures od ON od.id = o.default_departure_id
       LEFT JOIN LATERAL (
         SELECT d.departure_date, d.return_date, d.origin_city, d.transport, d.board, d.price_per_person, d.currency
         FROM offer_departures d
         WHERE d.offer_id = o.id
         ORDER BY d.departure_date ASC
         LIMIT 1
       ) oe ON TRUE
       LEFT JOIN LATERAL (
         SELECT ROUND(AVG(r.rating)::numeric,1) AS reviews_avg, COUNT(r.id) AS reviews_count
         FROM reviews r WHERE r.offer_id = o.id
       ) rv ON TRUE
       ORDER BY o.created_at DESC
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
      // board moved to offer_departures; ignore if present
      rating = 4.0,
      image = null,
      lat = null,
      lon = null,
      amenities = [],
      attractions = [],
      capacity = 1,
      host_user_id = null,
      active = true,
    } = req.body;

    if (!title || !location) {
      return res.status(400).json({ message: 'title, location required' });
    }

    const parsedCapacity = parseInt(capacity, 10);
    if (Number.isNaN(parsedCapacity) || parsedCapacity < 1) {
      return res.status(400).json({ message: 'capacity must be integer >= 1' });
    }

    // dates are managed via offer_departures only

    if (host_user_id !== null && typeof host_user_id === 'string' && !uuidRe.test(host_user_id)) {
      return res.status(400).json({ message: 'host_user_id must be UUID or null' });
    }

    // board validation handled when creating departures

  // ensure json arrays
  const imgs = Array.isArray(req.body.images) ? req.body.images : [];
  const amen = Array.isArray(amenities) ? amenities : [];
  const attr = Array.isArray(attractions) ? attractions : [];

    const pool = db();
    const insertSql = `
      INSERT INTO offers
        (title, description, location, rating, image, images, lat, lon, amenities, attractions,
         capacity, host_user_id, active)
      VALUES
        ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9::jsonb,$10::jsonb,
         $11,$12,$13)
      RETURNING id, title, description, location, rating, image, images, lat, lon, amenities, attractions,
                capacity, host_user_id, active, default_departure_id, created_at;
    `;
    const params = [
      title,
      description,
      location,
      Number(rating) || 0,
      image,
      JSON.stringify(imgs),
      lat === null ? null : Number(lat),
      lon === null ? null : Number(lon),
      JSON.stringify(amen),
      JSON.stringify(attr),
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
      `SELECT o.id, o.title, o.description, o.location,
              o.rating AS hotel_rating, o.image, o.images, o.lat, o.lon, o.amenities, o.attractions,
              o.capacity, o.host_user_id, o.active, o.default_departure_id, o.created_at, o.updated_at,
              COALESCE(od.departure_date, oe.departure_date) AS default_departure_date,
              COALESCE(od.return_date, oe.return_date) AS default_return_date,
              COALESCE(od.origin_city, oe.origin_city) AS default_origin_city,
              COALESCE(od.transport, oe.transport) AS default_transport,
              COALESCE(od.board, oe.board) AS board,
              COALESCE(od.price_per_person, oe.price_per_person) AS price,
              COALESCE(od.currency, oe.currency) AS currency,
              rv.reviews_avg, rv.reviews_count
       FROM offers o
       LEFT JOIN offer_departures od ON od.id = o.default_departure_id
       LEFT JOIN LATERAL (
         SELECT d.departure_date, d.return_date, d.origin_city, d.transport, d.board, d.price_per_person, d.currency
         FROM offer_departures d
         WHERE d.offer_id = o.id
         ORDER BY d.departure_date ASC
         LIMIT 1
       ) oe ON TRUE
       LEFT JOIN LATERAL (
         SELECT ROUND(AVG(r.rating)::numeric,1) AS reviews_avg, COUNT(r.id) AS reviews_count
         FROM reviews r WHERE r.offer_id = o.id
       ) rv ON TRUE
       WHERE o.id=$1
       LIMIT 1`,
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

// GET /api/offers/:id/departures?from=YYYY-MM-DD&to=YYYY-MM-DD&origin=Warszawa&transport=Samolot
router.get('/:id/departures', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'invalid id' });
    }

    const { from, to, origin, transport } = req.query || {};
    const where = ['offer_id = $1'];
    const params = [id];
    let i = 2;

    if (from) {
      if (!isoDateRe.test(String(from))) return res.status(400).json({ message: 'from must be ISO YYYY-MM-DD' });
      where.push(`departure_date >= $${i}`);
      params.push(from);
      i += 1;
    }
    if (to) {
      if (!isoDateRe.test(String(to))) return res.status(400).json({ message: 'to must be ISO YYYY-MM-DD' });
      where.push(`departure_date <= $${i}`);
      params.push(to);
      i += 1;
    }
    if (origin) {
      where.push(`origin_city = $${i}`);
      params.push(String(origin));
      i += 1;
    }
    if (transport) {
      where.push(`transport = $${i}`);
      params.push(String(transport));
      i += 1;
    }

    const pool = db();
    const { rows } = await pool.query(
            `SELECT id, offer_id, departure_date, return_date, price_per_person AS price,
              currency, origin_city, transport, board, seats_total, seats_sold, meta
       FROM offer_departures
       WHERE ${where.join(' AND ')}
       ORDER BY departure_date ASC
       LIMIT 500`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/offers/:id/departures error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});