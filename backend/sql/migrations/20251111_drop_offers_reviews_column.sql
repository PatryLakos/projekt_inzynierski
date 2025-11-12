-- Drop legacy JSONB reviews column from offers (safe if not used anymore)
ALTER TABLE offers DROP COLUMN IF EXISTS reviews;
