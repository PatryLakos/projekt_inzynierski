-- Migration: add default_departure_id to offers
BEGIN;

ALTER TABLE offers
  ADD COLUMN IF NOT EXISTS default_departure_id INT REFERENCES offer_departures(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS offers_default_departure_idx ON offers (default_departure_id);

COMMIT;
