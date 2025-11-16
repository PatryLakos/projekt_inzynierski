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

// Update user role (admin)
router.patch('/users/:id/role', auth, requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id);
    const role = String(req.body?.role || '').toLowerCase();
    if (!id) return res.status(400).json({ message: 'invalid id' });
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'role must be user or admin' });
    }

    // Optional safety: prevent demoting last admin
    if (role === 'user') {
      const { rows: adminCount } = await db().query('SELECT COUNT(*)::int AS c FROM users WHERE role = \'admin\'');
      const { rows: target } = await db().query('SELECT id, role FROM users WHERE id = $1::uuid', [id]);
      if (!target[0]) return res.status(404).json({ message: 'user not found' });
      if (target[0].role === 'admin' && adminCount[0].c <= 1) {
        return res.status(409).json({ message: 'cannot demote the last admin' });
      }
    }

    const { rows } = await db().query(
      'UPDATE users SET role = $1 WHERE id = $2::uuid RETURNING id, email, name, role, created_at',
      [role, id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'user not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('PATCH /api/admin/users/:id/role error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// Delete user (admin)
router.delete('/users/:id', auth, requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id);
    if (!id) return res.status(400).json({ message: 'invalid id' });

    // Optional safety: prevent deleting own account
    if (req.user && req.user.id === id) {
      return res.status(409).json({ message: 'cannot delete your own admin account' });
    }

    // Optional safety: prevent deleting last admin
    const { rows: target } = await db().query('SELECT id, role FROM users WHERE id = $1::uuid', [id]);
    if (!target[0]) return res.status(404).json({ message: 'user not found' });
    if (target[0].role === 'admin') {
      const { rows: adminCount } = await db().query('SELECT COUNT(*)::int AS c FROM users WHERE role = \'admin\'');
      if (adminCount[0].c <= 1) {
        return res.status(409).json({ message: 'cannot delete the last admin' });
      }
    }

    const { rowCount } = await db().query('DELETE FROM users WHERE id = $1::uuid', [id]);
    if (!rowCount) return res.status(404).json({ message: 'user not found' });
    return res.status(204).end();
  } catch (err) {
    console.error('DELETE /api/admin/users/:id error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// Offers list
router.get('/offers', auth, requireAdmin, async (_req, res) => {
  const { rows } = await db().query(
    `SELECT o.id, o.title, o.location,
            o.capacity, o.host_user_id, o.active, o.image, o.images, o.default_departure_id,
            o.created_at, o.updated_at,
            COALESCE(od.board, oe.board) AS board,
            COALESCE(od.price_per_person, oe.price_per_person) AS price,
            COALESCE(od.currency, oe.currency) AS currency,
            rv.reviews_avg, rv.reviews_count
     FROM offers o
     LEFT JOIN offer_departures od ON od.id = o.default_departure_id
     LEFT JOIN LATERAL (
       SELECT d.board, d.price_per_person, d.currency
       FROM offer_departures d
       WHERE d.offer_id = o.id
       ORDER BY d.departure_date ASC
       LIMIT 1
     ) oe ON TRUE
     LEFT JOIN LATERAL (
       SELECT ROUND(AVG(r.rating)::numeric,1) AS reviews_avg, COUNT(r.id) AS reviews_count
       FROM reviews r WHERE r.offer_id = o.id
     ) rv ON TRUE
     ORDER BY o.created_at DESC`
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
    setIfProvided('rating', (v) => (v === undefined ? prev.rating : Number(v)));
    setIfProvided('image', (v) => (v === undefined ? prev.image : (v || null)));
    setIfProvided('images', (v) => (Array.isArray(v) ? v : []));
    setIfProvided('lat', (v) => (v === undefined ? prev.lat : (v === null || v === '' ? null : Number(v))));
    setIfProvided('lon', (v) => (v === undefined ? prev.lon : (v === null || v === '' ? null : Number(v))));
  setIfProvided('amenities', (v) => (Array.isArray(v) ? v : []));
  setIfProvided('attractions', (v) => (Array.isArray(v) ? v : []));
    setIfProvided('capacity', (v) => (v === undefined ? prev.capacity : parseInt(v, 10)));
    setIfProvided('active', (v) => (v === undefined ? prev.active : !!v));
    setIfProvided('default_departure_id', (v) => (v == null || v === '' ? null : parseInt(v, 10)));

    // validations
    if (fields.capacity != null && (Number.isNaN(fields.capacity) || fields.capacity < 1)) {
      return res.status(400).json({ message: 'capacity must be integer >= 1' });
    }
    // dates removed; managed via offer_departures

  const sets = [];
    const vals = [];
    let i = 1;
    const push = (col, val, cast = '') => {
      sets.push(`${col} = $${i}${cast}`);
      vals.push(val);
      i += 1;
    };


    // validate default_departure_id belongs to this offer (if provided)
    if (Object.prototype.hasOwnProperty.call(fields, 'default_departure_id') && fields.default_departure_id != null) {
      const { rows: depCheck } = await pool.query(
        'SELECT id FROM offer_departures WHERE id=$1 AND offer_id=$2',
        [fields.default_departure_id, id]
      );
      if (!depCheck[0]) {
        return res.status(400).json({ message: 'default_departure_id must refer to an existing departure of this offer' });
      }
    }

    for (const [k, v] of Object.entries(fields)) {
      switch (k) {
        case 'images':
        case 'amenities':
        case 'attractions':
          // Ensure JSONB columns receive proper JSON strings and cast
          push(k, JSON.stringify(v ?? []), '::jsonb');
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

// --- Departures admin CRUD ---
// List departures for an offer
router.get('/offers/:id/departures', auth, requireAdmin, async (req, res) => {
  try {
    const offerId = Number(req.params.id);
    if (!Number.isInteger(offerId) || offerId <= 0) return res.status(400).json({ message: 'invalid offer id' });
    const { rows } = await db().query(
      `SELECT id, offer_id, departure_date, return_date, price_per_person, currency,
              origin_city, transport, board, seats_total, seats_sold, meta
       FROM offer_departures
       WHERE offer_id=$1
       ORDER BY departure_date ASC`,
      [offerId]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/admin/offers/:id/departures error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// Create a departure for an offer
router.post('/offers/:id/departures', auth, requireAdmin, async (req, res) => {
  try {
    const offerId = Number(req.params.id);
    if (!Number.isInteger(offerId) || offerId <= 0) return res.status(400).json({ message: 'invalid offer id' });
    const pool = db();
    const { rows: offerRows } = await pool.query('SELECT id, active FROM offers WHERE id=$1', [offerId]);
    if (!offerRows[0]) return res.status(404).json({ message: 'offer not found' });
    const {
      departure_date,
      return_date = null,
      price_per_person,
      currency = 'PLN',
      origin_city = 'Warszawa',
      transport = 'Samolot',
      board = null,
      seats_total = null,
      seats_sold = 0,
      meta = {},
    } = req.body || {};

    const isoRe = /^\d{4}-\d{2}-\d{2}$/;
    if (!departure_date || !isoRe.test(String(departure_date))) {
      return res.status(400).json({ message: 'departure_date must be YYYY-MM-DD' });
    }
    if (return_date && !isoRe.test(String(return_date))) {
      return res.status(400).json({ message: 'return_date must be YYYY-MM-DD or empty' });
    }
    if (return_date && new Date(return_date) < new Date(departure_date)) {
      return res.status(400).json({ message: 'return_date cannot be before departure_date' });
    }
    const priceNum = Number(price_per_person);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      return res.status(400).json({ message: 'price_per_person must be non-negative number' });
    }
    if (board) {
      const allowedBoards = ['BB','HB','FB','AI','UAI'];
      if (!allowedBoards.includes(String(board))) {
        return res.status(400).json({ message: 'invalid board code' });
      }
    }
    const seatsTotalNum = seats_total == null || seats_total === '' ? null : parseInt(seats_total, 10);
    if (seatsTotalNum != null && (Number.isNaN(seatsTotalNum) || seatsTotalNum < 0)) {
      return res.status(400).json({ message: 'seats_total must be integer >=0 or null' });
    }
    const seatsSoldNum = parseInt(seats_sold, 10);
    if (Number.isNaN(seatsSoldNum) || seatsSoldNum < 0) {
      return res.status(400).json({ message: 'seats_sold must be integer >=0' });
    }

    const { rows } = await pool.query(
      `INSERT INTO offer_departures (offer_id, departure_date, return_date, price_per_person, currency,
                                     origin_city, transport, board, seats_total, seats_sold, meta)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb)
       RETURNING id, offer_id, departure_date, return_date, price_per_person, currency,
                 origin_city, transport, board, seats_total, seats_sold, meta`,
      [offerId, departure_date, return_date, priceNum, currency, origin_city, transport, board, seatsTotalNum, seatsSoldNum, JSON.stringify(meta || {})]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /api/admin/offers/:id/departures error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// Update departure
router.put('/departures/:id', auth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'invalid id' });
    const pool = db();
    const { rows: existing } = await pool.query('SELECT * FROM offer_departures WHERE id=$1', [id]);
    if (!existing[0]) return res.status(404).json({ message: 'departure not found' });
    const prev = existing[0];
    const body = req.body || {};
    const isoRe = /^\d{4}-\d{2}-\d{2}$/;
    const fields = {};
    const setIf = (k, fn = (v)=>v) => { if (Object.prototype.hasOwnProperty.call(body, k)) fields[k] = fn(body[k]); };
    setIf('departure_date');
    setIf('return_date');
    setIf('price_per_person', v => v == null || v === '' ? prev.price_per_person : Number(v));
    setIf('currency');
    setIf('origin_city');
    setIf('transport');
    setIf('board');
    setIf('seats_total', v => v == null || v === '' ? null : parseInt(v,10));
    setIf('seats_sold', v => v == null || v === '' ? prev.seats_sold : parseInt(v,10));
    setIf('meta');

    if (fields.departure_date && !isoRe.test(String(fields.departure_date))) {
      return res.status(400).json({ message: 'departure_date must be YYYY-MM-DD' });
    }
    if (fields.return_date && !isoRe.test(String(fields.return_date))) {
      return res.status(400).json({ message: 'return_date must be YYYY-MM-DD' });
    }
    const depDate = fields.departure_date || prev.departure_date;
    const retDate = fields.return_date || prev.return_date;
    if (depDate && retDate && new Date(retDate) < new Date(depDate)) {
      return res.status(400).json({ message: 'return_date cannot be before departure_date' });
    }
    if (Object.prototype.hasOwnProperty.call(fields,'price_per_person')) {
      const p = Number(fields.price_per_person);
      if (Number.isNaN(p) || p < 0) return res.status(400).json({ message: 'price_per_person must be non-negative' });
    }
    if (fields.board) {
      const allowedBoards = ['BB','HB','FB','AI','UAI'];
      if (!allowedBoards.includes(String(fields.board))) return res.status(400).json({ message: 'invalid board code' });
    }
    if (Object.prototype.hasOwnProperty.call(fields,'seats_total') && fields.seats_total != null && (Number.isNaN(fields.seats_total) || fields.seats_total < 0)) {
      return res.status(400).json({ message: 'seats_total must be integer >=0 or null' });
    }
    if (Object.prototype.hasOwnProperty.call(fields,'seats_sold') && (Number.isNaN(fields.seats_sold) || fields.seats_sold < 0)) {
      return res.status(400).json({ message: 'seats_sold must be integer >=0' });
    }
    const sets = [];
    const vals = [];
    let i = 1;
    const push = (col,val,cast='') => { sets.push(`${col}=$${i}${cast}`); vals.push(val); i+=1; };
    for (const [k,v] of Object.entries(fields)) {
      if (k === 'meta') push(k, JSON.stringify(v ?? prev.meta), '::jsonb');
      else push(k, v);
    }
    if (!sets.length) return res.json(prev);
    const sql = `UPDATE offer_departures SET ${sets.join(', ')}, updated_at=NOW() WHERE id=$${i} RETURNING *`;
    vals.push(id);
    const { rows } = await pool.query(sql, vals);
    res.json(rows[0]);
  } catch (err) {
    console.error('PUT /api/admin/departures/:id error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// Delete departure
router.delete('/departures/:id', auth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'invalid id' });
    const { rowCount } = await db().query('DELETE FROM offer_departures WHERE id=$1', [id]);
    if (!rowCount) return res.status(404).json({ message: 'departure not found' });
    return res.status(204).end();
  } catch (err) {
    console.error('DELETE /api/admin/departures/:id error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});