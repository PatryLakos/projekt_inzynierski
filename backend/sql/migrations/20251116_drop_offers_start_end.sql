-- Migration: drop start_date and end_date from offers and related index
BEGIN;

-- Drop possible trigger dependencies not needed (no change)

-- Drop index if exists
DROP INDEX IF EXISTS offers_start_date_idx;

-- Drop columns if exist
ALTER TABLE offers
  DROP COLUMN IF EXISTS start_date,
  DROP COLUMN IF EXISTS end_date;

COMMIT;
