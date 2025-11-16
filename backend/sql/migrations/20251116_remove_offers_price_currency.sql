-- Migration: remove price and currency columns from offers
-- Reason: pricing now fully handled by offer_departures (price_per_person, currency)

ALTER TABLE offers DROP COLUMN IF EXISTS price;
ALTER TABLE offers DROP COLUMN IF EXISTS currency;
