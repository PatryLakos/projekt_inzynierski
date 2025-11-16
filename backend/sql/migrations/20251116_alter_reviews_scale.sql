-- Migration: change reviews.rating scale from 0..5 to 0..10
-- 1) Widen type to NUMERIC(3,1)
ALTER TABLE reviews
  ALTER COLUMN rating TYPE NUMERIC(3,1);

-- 2) Drop old constraint (name was likely reviews_rating_check)
ALTER TABLE reviews
  DROP CONSTRAINT IF EXISTS reviews_rating_check;

-- 3) Add new constraint for 0..10
ALTER TABLE reviews
  ADD CONSTRAINT reviews_rating_check CHECK (rating >= 0 AND rating <= 10);

-- 4) Scale existing values (they were 0..5) to 0..10
UPDATE reviews SET rating = ROUND(rating * 2, 1) WHERE rating <= 5;

-- Done.