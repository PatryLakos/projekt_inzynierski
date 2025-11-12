import express from 'express';
import { db } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// GET /api/offers/:offerId/reviews - list reviews for an offer
router.get('/offers/:offerId/reviews', async (req, res) => {
  try {
    const offerId = Number(req.params.offerId);
    if (!Number.isInteger(offerId) || offerId <= 0) {
      return res.status(400).json({ message: 'invalid offer id' });
    }
    const pool = db();
    const { rows } = await pool.query(
      `SELECT r.id, r.offer_id, r.author_id, r.rating, r.text, r.created_at,
              u.name AS author_name
         FROM reviews r
         LEFT JOIN users u ON u.id = r.author_id
        WHERE r.offer_id = $1
        ORDER BY r.created_at DESC`,
      [offerId]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/offers/:offerId/reviews error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// POST /api/offers/:offerId/reviews - add a review (auth required)
router.post('/offers/:offerId/reviews', auth, async (req, res) => {
  try {
    const offerId = Number(req.params.offerId);
    if (!Number.isInteger(offerId) || offerId <= 0) {
      return res.status(400).json({ message: 'invalid offer id' });
    }
    const { rating, text } = req.body || {};
    const rVal = Number(rating);
    if (Number.isNaN(rVal) || rVal < 1 || rVal > 5) {
      return res.status(400).json({ message: 'rating must be 1..5' });
    }
    const cleanText = (text || '').trim();
    if (!cleanText) return res.status(400).json({ message: 'text required' });

    const pool = db();
    const { rows: offerRows } = await pool.query('SELECT id FROM offers WHERE id=$1 LIMIT 1', [offerId]);
    if (!offerRows[0]) return res.status(404).json({ message: 'offer not found' });

    const { rows } = await pool.query(
      `INSERT INTO reviews (offer_id, author_id, rating, text)
       VALUES ($1,$2,$3,$4)
       RETURNING id, offer_id, author_id, rating, text, created_at`,
      [offerId, req.user.id, rVal, cleanText]
    );

    // Recalculate and update average rating on offers
    const { rows: avgRows } = await pool.query(
      'SELECT ROUND(AVG(rating)::numeric,1) AS avg FROM reviews WHERE offer_id=$1',
      [offerId]
    );
    const avg = avgRows[0]?.avg ?? 4.0;
    await pool.query('UPDATE offers SET rating=$1, updated_at=NOW() WHERE id=$2', [avg, offerId]);

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /api/offers/:offerId/reviews error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

// DELETE /api/reviews/:id - delete review (author or admin)
router.delete('/reviews/:id', auth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'invalid id' });
    const pool = db();
    const { rows: revRows } = await pool.query('SELECT id, offer_id, author_id FROM reviews WHERE id=$1', [id]);
    const review = revRows[0];
    if (!review) return res.status(404).json({ message: 'review not found' });
    if (review.author_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'forbidden' });
    }
    await pool.query('DELETE FROM reviews WHERE id=$1', [id]);
    // Recompute avg
    const { rows: avgRows } = await pool.query('SELECT ROUND(AVG(rating)::numeric,1) AS avg FROM reviews WHERE offer_id=$1', [review.offer_id]);
    const newAvg = avgRows[0]?.avg ?? 4.0;
    await pool.query('UPDATE offers SET rating=$1, updated_at=NOW() WHERE id=$2', [newAvg, review.offer_id]);
    res.status(204).end();
  } catch (err) {
    console.error('DELETE /api/reviews/:id error:', err);
    res.status(500).json({ message: 'internal server error' });
  }
});

export default router;
