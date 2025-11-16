-- Migration: drop offer_booking_panels table
BEGIN;

-- Drop trigger if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'offer_booking_panels_touch_updated_at'
  ) THEN
    EXECUTE 'DROP TRIGGER offer_booking_panels_touch_updated_at ON offer_booking_panels';
  END IF;
END$$;

-- Drop table safely
DROP TABLE IF EXISTS offer_booking_panels;

COMMIT;
