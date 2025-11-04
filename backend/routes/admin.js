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
    `SELECT id, title, location, price, currency, start_date, end_date,
            capacity, host_user_id, active, images, created_at, updated_at
     FROM offers
     ORDER BY created_at DESC`
  );
  res.json(rows);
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