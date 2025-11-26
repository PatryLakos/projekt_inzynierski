import { Router } from 'express';
import { db } from '../db.js';
import jwt from 'jsonwebtoken';
import { auth } from '../middleware/auth.js';

const router = Router();

const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isoDateRe = /^\d{4}-\d{2}-\d{2}$/;

// GET /api/offers?limit=100
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(500, Math.max(1, parseInt(req.query.limit || '100', 10)));
    // optionally extract user id from bearer token to mark favorites
    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.slice(7);
        const payload = jwt.verify(token, process.env.JWT_SECRET || 'change_me');
        userId = payload.id;
      } catch {}
    }
    const pool = db();
    const params = [limit];
    let userJoin = '';
    if (userId) {
      params.push(userId); // $2
      userJoin = 'LEFT JOIN favorites_offers f ON f.offer_id = o.id AND f.user_id = $2';
    }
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
              rv.reviews_avg, rv.reviews_count,
              ${userId ? 'CASE WHEN f.user_id IS NOT NULL THEN true ELSE false END AS is_favorite' : 'false AS is_favorite'}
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
       ${userJoin}
       ORDER BY o.created_at DESC
       LIMIT $1`,
      params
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

// GET /api/offers/popular - top 8 by reviews_count (must be BEFORE :id route)
router.get('/popular', async (req, res) => {
  try {
    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.slice(7);
        const payload = jwt.verify(token, process.env.JWT_SECRET || 'change_me');
        userId = payload.id;
      } catch {}
    }
    const pool = db();
    const params = [];
    let favJoin = '';
    let favSelect = 'false AS is_favorite';
    if (userId) {
      params.push(userId); // $1
      favJoin = 'LEFT JOIN favorites_offers f ON f.offer_id = o.id AND f.user_id = $1';
      favSelect = 'CASE WHEN f.user_id IS NOT NULL THEN true ELSE false END AS is_favorite';
    }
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
              rv.reviews_avg, rv.reviews_count,
              ${favSelect}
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
       ${favJoin}
       ORDER BY COALESCE(rv.reviews_count,0) DESC, COALESCE(rv.reviews_avg,0) DESC
       LIMIT 8`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/offers/popular error:', err);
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
    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.slice(7);
        const payload = jwt.verify(token, process.env.JWT_SECRET || 'change_me');
        userId = payload.id;
      } catch {}
    }
    const pool = db();
    const params = [id];
    let favSelect = 'false AS is_favorite';
    let favJoin = '';
    if (userId) {
      params.push(userId); // $2
      favJoin = 'LEFT JOIN favorites_offers f ON f.offer_id = o.id AND f.user_id = $2';
      favSelect = 'CASE WHEN f.user_id IS NOT NULL THEN true ELSE false END AS is_favorite';
    }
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
              rv.reviews_avg, rv.reviews_count,
              ${favSelect}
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
       ${favJoin}
       WHERE o.id=$1
       LIMIT 1`,
      params
    );
    if (!rows[0]) return res.status(404).json({ message: 'offer not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('GET /api/offers/:id error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// Favorite endpoints (auth required)
router.post('/:id/favorite', auth, async (req, res) => {
  try {
    const offerId = Number(req.params.id);
    if (!Number.isInteger(offerId) || offerId <= 0) return res.status(400).json({ message: 'invalid id' });
    const pool = db();
    // ensure offer exists
    const { rows: offerRows } = await pool.query('SELECT id FROM offers WHERE id=$1 LIMIT 1', [offerId]);
    if (!offerRows[0]) return res.status(404).json({ message: 'offer not found' });
    try {
      await pool.query(
        'INSERT INTO favorites_offers (user_id, offer_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
        [req.user.id, offerId]
      );
    } catch (e) {
      console.error('favorite insert error', e);
      return res.status(500).json({ message: 'cannot favorite offer' });
    }
    return res.status(201).json({ message: 'favorited' });
  } catch (err) {
    console.error('POST /api/offers/:id/favorite error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

router.delete('/:id/favorite', auth, async (req, res) => {
  try {
    const offerId = Number(req.params.id);
    if (!Number.isInteger(offerId) || offerId <= 0) return res.status(400).json({ message: 'invalid id' });
    const { rowCount } = await db().query('DELETE FROM favorites_offers WHERE user_id=$1 AND offer_id=$2', [req.user.id, offerId]);
    if (!rowCount) return res.status(404).json({ message: 'not favorited' });
    return res.status(204).end();
  } catch (err) {
    console.error('DELETE /api/offers/:id/favorite error:', err);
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
         AND (
           seats_total IS NULL
           OR seats_total <= 0
           OR COALESCE(seats_sold, 0) < seats_total
         )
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

