import { Router } from 'express';
import { db } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// POST /api/bookings (authenticated)
router.post('/', auth, async (req, res) => {
  const pool = db();
  const client = await pool.connect();
  try {
    res.set('X-Bookings-Route-Version','v2-seats');
    const {
      offer_id,
      guests: guestsRaw = 1,
      departure_id: depIdInput = null,
      board: boardOverride = null,
      transport = null,
      departure_city = null,
      travellers = []
    } = req.body;
    const user_id = req.user.id;
    if (!offer_id || !user_id) return res.status(400).json({ message: 'offer_id required (sprawdź czy wysyłasz offer_id lub id)' });

    await client.query('BEGIN');

    const { rows: offerRows } = await client.query(
      'SELECT id, capacity, active, default_departure_id FROM offers WHERE id=$1',
      [offer_id]
    );
    const offer = offerRows[0];
    if (!offer) return res.status(404).json({ message: 'offer not found' });
    if (offer.active === false) return res.status(400).json({ message: 'offer is not active' });

    const effectiveDepartureId = depIdInput || offer.default_departure_id;
    if (!effectiveDepartureId) {
      return res.status(400).json({ message: 'departure_id is required (none provided and no default_departure_id)' });
    }

    const { rows: depRows } = await client.query(
      `SELECT id, offer_id, departure_date, return_date, price_per_person, origin_city, transport, board, seats_total, seats_sold
       FROM offer_departures WHERE id=$1 AND offer_id=$2`,
      [effectiveDepartureId, offer_id]
    );
    const dep = depRows[0];
    if (!dep) return res.status(404).json({ message: 'departure not found for this offer' });

    const effStart = dep.departure_date;
    const effEnd = dep.return_date || dep.departure_date;
    if (!effStart || !effEnd) return res.status(400).json({ message: 'invalid departure dates' });
    if (new Date(effStart) > new Date(effEnd)) return res.status(400).json({ message: 'invalid dates' });

    const guests = Number(guestsRaw) || (Array.isArray(travellers) ? travellers.length : 1) || 1;

    if (offer.capacity && guests > Number(offer.capacity)) {
      return res.status(400).json({ message: 'guests exceed offer capacity' });
    }

    // seat availability (remove previous hard conflict)
    if (dep.seats_total) {
      const { rows: seatRows } = await client.query(
        'SELECT COALESCE(SUM(guests),0) AS used FROM bookings WHERE offer_id=$1 AND departure_id=$2 AND status!=\'cancelled\'',
        [offer_id, dep.id]
      );
      const used = Number(seatRows[0]?.used || 0);
      if (used + guests > Number(dep.seats_total)) {
        return res.status(409).json({ message: 'brak wolnych miejsc na wybrany termin' });
      }
    }

    const pricePerUnit = Number(dep.price_per_person) || 0;
    const total = Number((pricePerUnit * guests).toFixed(2));

    const usedBoard = dep.board || boardOverride || null;
    if (usedBoard) {
      const allowed = ['BB','HB','FB','AI','UAI'];
      if (!allowed.includes(String(usedBoard))) {
        return res.status(400).json({ message: 'invalid board code' });
      }
    }

    const depCity = departure_city || dep.origin_city || null;
    const depTransport = transport || dep.transport || null;

    const { rows: inserted } = await client.query(
      `INSERT INTO bookings (offer_id, user_id, start_date, end_date, guests, total_price, status, departure_id, board, transport, departure_city)
       VALUES ($1,$2,$3,$4,$5,$6,'confirmed',$7,$8,$9,$10) RETURNING *`,
      [offer_id, user_id, effStart, effEnd, guests, total, dep.id, usedBoard, depTransport, depCity]
    );
    const booking = inserted[0];

    // update seats_sold
    if (dep.seats_total) {
      await client.query(
        'UPDATE offer_departures SET seats_sold = COALESCE(seats_sold,0) + $1 WHERE id=$2',
        [guests, dep.id]
      );
    }

    const travArr = Array.isArray(travellers)
      ? travellers.filter(t => t && t.first_name && t.last_name && t.email)
      : [];
    if (travArr.length) {
      const values = [];
      const params = [];
      travArr.forEach((t, i) => {
        const base = i * 5;
        values.push(`($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5})`);
        params.push(
          booking.id,
          String(t.first_name).trim(),
          String(t.last_name).trim(),
          String(t.email).trim(),
          String(t.phone || '').trim()
        );
      });
      await client.query(
        `INSERT INTO booking_travellers (booking_id, first_name, last_name, email, phone)
         VALUES ${values.join(',')}`,
        params
      );
    }

    // NEW: insert billing address if provided (idempotent via UPSERT)
    const addrRaw = req.body.billing_address || req.body.address;
    if (addrRaw && addrRaw.street && (addrRaw.postal_code || addrRaw.zip) && addrRaw.city && addrRaw.country) {
      const street = String(addrRaw.street).trim();
      const postal = String((addrRaw.postal_code ?? addrRaw.zip)).trim();
      const city = String(addrRaw.city).trim();
      const country = String(addrRaw.country).trim();
      const notes = addrRaw.notes ? String(addrRaw.notes).trim() : null;
      const firstName = (addrRaw.first_name ?? addrRaw.firstName ?? '').toString().trim() || null;
      const lastName  = (addrRaw.last_name  ?? addrRaw.lastName  ?? '').toString().trim() || null;

      await client.query(
        `INSERT INTO billing_addresses (booking_id, first_name, last_name, street, postal_code, city, country, notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (booking_id) DO UPDATE
         SET first_name = EXCLUDED.first_name,
             last_name  = EXCLUDED.last_name,
             street     = EXCLUDED.street,
             postal_code= EXCLUDED.postal_code,
             city       = EXCLUDED.city,
             country    = EXCLUDED.country,
             notes      = EXCLUDED.notes`,
        [booking.id, firstName, lastName, street, postal, city, country, notes]
      );
    }

    // Record payment using selected method (default 'card')
    const methodRaw = (req.body.payment_method ?? req.body.paymentMethod ?? 'card');
    const method = String(methodRaw).toLowerCase();
    const methodAllowed = method === 'blik' || method === 'card' ? method : 'card';
    try {
      await client.query(
        'INSERT INTO payments (booking_id, user_id, method, amount) VALUES ($1,$2,$3,$4)',
        [booking.id, user_id, methodAllowed, total]
      );
      console.log('payments insert ok', { booking_id: booking.id, user_id, method: methodAllowed, amount: total });
    } catch (e) {
      // If payments table is missing, don't fail the whole booking
      console.warn('payments insert skipped:', e?.message || e);
    }

    await client.query('COMMIT');
    return res.status(201).json({
      ...booking,
      travellers_inserted: Array.isArray(travellers)
        ? travellers.filter(t => t && t.first_name && t.last_name && t.email).length
        : 0
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('POST /api/bookings error:', err);
    return res.status(500).json({ message: err?.message === 'offer not available for given departure'
      ? 'Stary kod konfliktu nadal aktywny – zrestartuj serwer backend.'
      : 'internal server error' });
  } finally {
    client.release();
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
    const userId = req.user.id;
    const pool = db();
    const { rows } = await pool.query(
      `SELECT
         b.id,
         b.offer_id,
         b.start_date,
         b.end_date,
         b.guests,
         b.total_price,
         b.status,
         b.created_at,
         b.board,
         b.departure_id,
         o.title,
         o.location,
         o.images,
         d.transport,
         d.origin_city,
         d.board AS departure_board
       FROM bookings b
       JOIN offers o ON o.id = b.offer_id
       LEFT JOIN offer_departures d ON d.id = b.departure_id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [userId]
    );
    // derive status based on dates; optionally persist changes (except if already cancelled)
    const now = new Date();
    const derived = [];
    for (const r of rows) {
      let newStatus = r.status;
      if (r.status !== 'cancelled') {
        const start = r.start_date ? new Date(r.start_date) : null;
        const end = r.end_date ? new Date(r.end_date) : null;
        if (start && end) {
          if (now < start) newStatus = 'scheduled';
          else if (now >= start && now <= end) newStatus = 'in-progress';
          else if (now > end) newStatus = 'completed';
        }
      }
      // persist if changed
      if (newStatus !== r.status) {
        await pool.query('UPDATE bookings SET status=$1, updated_at=NOW() WHERE id=$2', [newStatus, r.id]);
        r.status = newStatus;
      }
      derived.push(r);
    }
    res.json(derived);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to load your bookings' });
  }
});

// GET /api/bookings/:id/details
// - admin: może zobaczyć dowolną rezerwację
// - zwykły użytkownik: tylko własną (po user_id)
router.get('/:id/details', auth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ message: 'invalid id' });

    const pool = db();

    // core booking + offer + departure meta
    const { rows: brows } = await pool.query(
      `SELECT
         b.*,
         o.title        AS offer_title,
         o.location     AS location,
         o.image        AS offer_image,
         o.images       AS images,
         d.transport    AS transport,
         d.origin_city  AS origin_city,
         d.board        AS departure_board
       FROM bookings b
       JOIN offers o ON o.id = b.offer_id
       LEFT JOIN offer_departures d ON d.id = b.departure_id
       WHERE b.id = $1
       LIMIT 1`,
      [id]
    );
    const booking = brows[0];
    if (!booking) return res.status(404).json({ message: 'booking not found' });

    // authorization: admin może wszystko, user tylko swoją rezerwację
    const user = req.user || {};
    if (user.role !== 'admin' && booking.user_id !== user.id) {
      return res.status(403).json({ message: 'forbidden' });
    }

    // derive and persist status unless cancelled
    if (booking.status !== 'cancelled' && booking.start_date && booking.end_date) {
      const now = new Date();
      const start = new Date(booking.start_date);
      const end = new Date(booking.end_date);
      let newStatus = booking.status;
      if (now < start) newStatus = 'scheduled';
      else if (now >= start && now <= end) newStatus = 'in-progress';
      else if (now > end) newStatus = 'completed';
      if (newStatus !== booking.status) {
        await pool.query('UPDATE bookings SET status=$1, updated_at=NOW() WHERE id=$2', [newStatus, booking.id]);
        booking.status = newStatus;
      }
    }

    // travellers
    const { rows: travs } = await pool.query(
      `SELECT id, first_name, last_name, email, phone
       FROM booking_travellers
       WHERE booking_id = $1
       ORDER BY id ASC`,
      [id]
    );

    // billing address
      const { rows: addrRows } = await pool.query(
        `SELECT id, first_name, last_name, street, postal_code, city, country, notes
       FROM billing_addresses
       WHERE booking_id = $1
       LIMIT 1`,
      [id]
    );
    const billing_address = addrRows[0] || null;

    // build payload (keep keys expected by frontend)
    const payload = {
      id: booking.id,
      offer_id: booking.offer_id,
      offer_title: booking.offer_title,
      offer_image: booking.offer_image,
      images: booking.images,
      location: booking.location,
      start_date: booking.start_date,
      end_date: booking.end_date,
      guests: booking.guests,
      total_price: booking.total_price,
      status: booking.status,
      board: booking.board || booking.departure_board || null,
      transport: booking.transport,
      origin_city: booking.origin_city,
      departure_city: booking.departure_city,
      created_at: booking.created_at,
      travellers: travs,
      billing_address
    };

    res.json(payload);
  } catch (e) {
    console.error('GET /api/bookings/:id/details error:', e);
    res.status(500).json({ message: 'internal server error' });
  }
});

export default router;
// PATCH /api/bookings/:id/cancel — user cancels own booking
router.patch('/:id/cancel', auth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ message: 'invalid id' });
    const userId = req.user.id;
    const pool = db();

    // Ensure booking exists and belongs to user
    const { rows: brows } = await pool.query('SELECT id, user_id, status, guests, departure_id FROM bookings WHERE id=$1', [id]);
    const booking = brows[0];
    if (!booking) return res.status(404).json({ message: 'booking not found' });
    if (booking.user_id !== userId) return res.status(403).json({ message: 'forbidden' });
    if (booking.status === 'cancelled') return res.status(200).json({ ok: true, status: 'cancelled' });

    // Mark as cancelled
    await pool.query('UPDATE bookings SET status=\'cancelled\', updated_at=NOW() WHERE id=$1', [id]);

    // Optionally free seats_sold when tracked
    if (booking.departure_id) {
      await pool.query('UPDATE offer_departures SET seats_sold = GREATEST(COALESCE(seats_sold,0) - $1, 0) WHERE id=$2', [Number(booking.guests||0), booking.departure_id]);
    }

    res.json({ ok: true, status: 'cancelled' });
  } catch (e) {
    console.error('PATCH /api/bookings/:id/cancel error:', e);
    res.status(500).json({ message: 'internal server error' });
  }
});