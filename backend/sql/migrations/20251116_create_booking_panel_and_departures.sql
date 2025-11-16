-- Migration: create booking panel config and departures (per-date pricing)
-- Safe to run incrementally; leaves existing schema intact for compatibility

BEGIN;

-- 1) Per-offer booking panel configuration (1:1 with offers)
--    Stores allowed options and UI defaults for the right-side panel.
CREATE TABLE IF NOT EXISTS offer_booking_panels (
  id SERIAL PRIMARY KEY,
  offer_id INT NOT NULL UNIQUE REFERENCES offers(id) ON DELETE CASCADE,
  -- Defaults/constraints for UI
  min_guests INT NOT NULL DEFAULT 1 CHECK (min_guests >= 1),
  max_guests INT NOT NULL DEFAULT 4 CHECK (max_guests >= 1),
  default_transport TEXT DEFAULT 'Samolot',
  allowed_transports TEXT[] DEFAULT ARRAY['Samolot','Autokar','Własny dojazd'],
  default_departure_city TEXT DEFAULT 'Warszawa',
  allowed_departure_cities TEXT[] DEFAULT ARRAY['Warszawa','Kraków','Gdańsk','Wrocław','Poznań'],
  -- Board (meal plan) options
  board_options TEXT[] DEFAULT ARRAY['BB','HB','AI'],
  -- When true, panel should treat dates as locked to offer.start_date/end_date
  lock_dates BOOLEAN NOT NULL DEFAULT false,
  -- Extra flexible options bag for future flags, prices, toggles
  options JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS offer_booking_panels_offer_idx
  ON offer_booking_panels (offer_id);

-- Touch trigger for booking panel
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'offer_booking_panels_touch_updated_at'
  ) THEN
    CREATE TRIGGER offer_booking_panels_touch_updated_at
    BEFORE UPDATE ON offer_booking_panels
    FOR EACH ROW
    EXECUTE PROCEDURE touch_updated_at();
  END IF;
END$$;

-- 2) Per-date departures with individual price (N:1 to offers)
--    Each row represents one available flight/date (optionally with origin/transport) and price per person.
CREATE TABLE IF NOT EXISTS offer_departures (
  id SERIAL PRIMARY KEY,
  offer_id INT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  departure_date DATE NOT NULL,
  return_date DATE,
  price_per_person NUMERIC(10,2) NOT NULL CHECK (price_per_person >= 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
  origin_city TEXT DEFAULT 'Warszawa',
  transport TEXT DEFAULT 'Samolot',
  seats_total INT,
  seats_sold INT DEFAULT 0 CHECK (seats_sold >= 0),
  meta JSONB NOT NULL DEFAULT '{}', -- airline, flight_no, baggage, etc.
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS offer_departures_offer_date_idx
  ON offer_departures (offer_id, departure_date);

-- prevent duplicates for the same offer/date/origin/transport (using expression unique index)
CREATE UNIQUE INDEX IF NOT EXISTS offer_departures_unique_tuple
  ON offer_departures (
    offer_id,
    departure_date,
    COALESCE(origin_city, ''),
    COALESCE(transport, '')
  );

-- Touch trigger for departures
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'offer_departures_touch_updated_at'
  ) THEN
    CREATE TRIGGER offer_departures_touch_updated_at
    BEFORE UPDATE ON offer_departures
    FOR EACH ROW
    EXECUTE PROCEDURE touch_updated_at();
  END IF;
END$$;

-- 3) Prepare bookings to link to a concrete departure (optional for now)
ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS departure_id INT REFERENCES offer_departures(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS board VARCHAR(10),
  ADD COLUMN IF NOT EXISTS transport TEXT,
  ADD COLUMN IF NOT EXISTS departure_city TEXT;

CREATE INDEX IF NOT EXISTS bookings_departure_idx ON bookings (departure_id);

COMMIT;
