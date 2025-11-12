-- Enable extensions useful for ids & password hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Danger in dev only: drop for clean recreate
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS offers CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS users_created_at_idx ON users (created_at DESC);

-- Offers table for vacation offers
CREATE TABLE IF NOT EXISTS offers (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
  board VARCHAR(10),
  rating NUMERIC(2,1) DEFAULT 4.0 CHECK (rating >= 0 AND rating <= 5),
  image TEXT,
  images JSONB DEFAULT '[]'::jsonb,
  lat DOUBLE PRECISION,
  lon DOUBLE PRECISION,
  amenities JSONB DEFAULT '[]'::jsonb,
  attractions JSONB DEFAULT '[]'::jsonb,
  -- Optional travel fields (can be NULL)
  start_date DATE,
  end_date DATE,
  capacity INT DEFAULT 1 CHECK (capacity >= 1),
  host_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- indexes to speed up common queries
CREATE INDEX IF NOT EXISTS offers_location_idx ON offers (location);
CREATE INDEX IF NOT EXISTS offers_active_idx ON offers (active);
CREATE INDEX IF NOT EXISTS offers_start_date_idx ON offers (start_date);

-- trigger to update updated_at on row change (optional)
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

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  offer_id INT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  guests INT NOT NULL DEFAULT 1 CHECK (guests >= 1),
  total_price NUMERIC(10,2) NOT NULL CHECK (total_price >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending|confirmed|cancelled
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bookings_offer_idx ON bookings (offer_id);
CREATE INDEX IF NOT EXISTS bookings_user_idx ON bookings (user_id);

-- If touch_updated_at function exists, attach trigger for bookings
DROP TRIGGER IF EXISTS bookings_touch_updated_at ON bookings;
CREATE TRIGGER bookings_touch_updated_at
BEFORE UPDATE ON bookings
FOR EACH ROW
EXECUTE PROCEDURE touch_updated_at();

-- Reviews table (normalized opinions per offer)
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  offer_id INT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  author_id UUID REFERENCES users(id) ON DELETE SET NULL,
  rating NUMERIC(2,1) NOT NULL CHECK (rating >= 0 AND rating <= 5),
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reviews_offer_idx ON reviews (offer_id);
