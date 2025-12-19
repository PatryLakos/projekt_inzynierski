-- =============================================
-- Extensions (UUID generation, crypto helpers)
-- =============================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =====================
-- Users
-- =====================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS users_created_at_idx ON users (created_at DESC);

-- =====================
-- Offers 
-- =====================
CREATE TABLE IF NOT EXISTS offers (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT NOT NULL,
  rating NUMERIC(2,1) DEFAULT 4.0 CHECK (rating >= 0 AND rating <= 5),
  image TEXT,
  images JSONB DEFAULT '[]'::jsonb,
  lat DOUBLE PRECISION,
  lon DOUBLE PRECISION,
  amenities JSONB DEFAULT '[]'::jsonb,
  attractions JSONB DEFAULT '[]'::jsonb,
  capacity INT DEFAULT 1 CHECK (capacity >= 1),
  host_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- indexes to speed up common queries
CREATE INDEX IF NOT EXISTS offers_location_idx ON offers (location);
CREATE INDEX IF NOT EXISTS offers_active_idx ON offers (active);
-- dates are handled via offer_departures

-- Trigger to update updated_at on row change
CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS offers_touch_updated_at ON offers;
CREATE TRIGGER offers_touch_updated_at
BEFORE UPDATE ON offers
FOR EACH ROW
EXECUTE PROCEDURE touch_updated_at();

-- =====================
-- Offer Departures 
-- =====================
CREATE TABLE IF NOT EXISTS offer_departures (
  id SERIAL PRIMARY KEY,
  offer_id INT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  departure_date DATE NOT NULL,
  return_date DATE,
  price_per_person NUMERIC(10,2) NOT NULL CHECK (price_per_person >= 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
  origin_city TEXT DEFAULT 'Warszawa',
  transport TEXT DEFAULT 'Samolot',
  board VARCHAR(10),
  seats_total INT,
  seats_sold INT DEFAULT 0 CHECK (seats_sold >= 0),
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS offer_departures_offer_date_idx
  ON offer_departures (offer_id, departure_date);

-- Prevent duplicates for the same offer/date/origin/transport
CREATE UNIQUE INDEX IF NOT EXISTS offer_departures_unique_tuple
  ON offer_departures (
    offer_id,
    departure_date,
    COALESCE(origin_city, ''),
    COALESCE(transport, '')
  );

-- Touch trigger for offer_departures
DROP TRIGGER IF EXISTS offer_departures_touch_updated_at ON offer_departures;
CREATE TRIGGER offer_departures_touch_updated_at
BEFORE UPDATE ON offer_departures
FOR EACH ROW
EXECUTE PROCEDURE touch_updated_at();

-- Add optional default departure reference to offers (after offer_departures exists)
ALTER TABLE offers
  ADD COLUMN IF NOT EXISTS default_departure_id INT REFERENCES offer_departures(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS offers_default_departure_idx ON offers (default_departure_id);

-- =====================
-- Bookings
-- =====================
CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  offer_id INT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  guests INT NOT NULL DEFAULT 1 CHECK (guests >= 1),
  total_price NUMERIC(10,2) NOT NULL CHECK (total_price >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'confirmed', -- confirmed|cancelled; runtime derives in-progress/completed
  departure_id INT REFERENCES offer_departures(id) ON DELETE SET NULL,
  board VARCHAR(10),
  transport TEXT,
  departure_city TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bookings_offer_idx ON bookings (offer_id);
CREATE INDEX IF NOT EXISTS bookings_user_idx ON bookings (user_id);
CREATE INDEX IF NOT EXISTS bookings_departure_idx ON bookings (departure_id);

-- If touch_updated_at function exists, attach trigger for bookings
DROP TRIGGER IF EXISTS bookings_touch_updated_at ON bookings;
CREATE TRIGGER bookings_touch_updated_at
BEFORE UPDATE ON bookings
FOR EACH ROW
EXECUTE PROCEDURE touch_updated_at();

-- =====================
-- Booking Travellers (per-person details)
-- =====================
CREATE TABLE IF NOT EXISTS booking_travellers (
  id SERIAL PRIMARY KEY,
  booking_id INT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS booking_travellers_booking_idx ON booking_travellers (booking_id);

-- =====================
-- Billing Addresses (payer details per booking)
-- =====================
CREATE TABLE IF NOT EXISTS billing_addresses (
  id SERIAL PRIMARY KEY,
  booking_id INT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name TEXT,
  street TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS billing_addresses_booking_idx ON billing_addresses (booking_id);
-- Enforce one billing address per booking to support UPSERT logic
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE schemaname = current_schema() AND indexname = 'billing_addresses_booking_unique'
  ) THEN
    CREATE UNIQUE INDEX billing_addresses_booking_unique ON billing_addresses (booking_id);
  END IF;
END $$;

-- =====================
-- Reviews (opinions per offer)
-- =====================
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  offer_id INT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  author_id UUID REFERENCES users(id) ON DELETE SET NULL,
  rating NUMERIC(3,1) NOT NULL CHECK (rating >= 0 AND rating <= 10),
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reviews_offer_idx ON reviews (offer_id);

-- =====================
-- Favorites (offers bookmarked by users)
-- =====================
CREATE TABLE IF NOT EXISTS favorites_offers (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  offer_id INT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, offer_id)
);

CREATE INDEX IF NOT EXISTS favorites_offers_user_idx ON favorites_offers (user_id);
CREATE INDEX IF NOT EXISTS favorites_offers_offer_idx ON favorites_offers (offer_id);

-- =====================
-- Payments (records of user payments per booking)
-- =====================
CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  booking_id INT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  method VARCHAR(20) NOT NULL, -- e.g., 'blik' | 'card'
  amount NUMERIC(10,2) NOT NULL CHECK (amount >= 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
  status VARCHAR(20) NOT NULL DEFAULT 'paid', -- paid|failed|refunded (optional)
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS payments_booking_idx ON payments (booking_id);
CREATE INDEX IF NOT EXISTS payments_user_idx ON payments (user_id);

-- =====================
-- Support Questions (help/FAQ contact from users)
-- =====================
CREATE TABLE IF NOT EXISTS support_questions (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'new', -- new|in_progress|answered|closed
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS support_questions_touch_updated_at ON support_questions;
CREATE TRIGGER support_questions_touch_updated_at
BEFORE UPDATE ON support_questions
FOR EACH ROW
EXECUTE PROCEDURE touch_updated_at();
