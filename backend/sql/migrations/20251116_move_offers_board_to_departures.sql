-- Migration: move board from offers to offer_departures
-- 1. Add board column to offer_departures
ALTER TABLE offer_departures ADD COLUMN board VARCHAR(10);
-- 2. Constraint for allowed values (nullable allowed)
ALTER TABLE offer_departures ADD CONSTRAINT offer_departures_board_check CHECK (board IS NULL OR board IN ('BB','HB','FB','AI','UAI'));
-- 3. Copy existing values from offers.board into matching departure rows (if any exist)
UPDATE offer_departures d SET board = o.board
FROM offers o WHERE d.offer_id = o.id AND o.board IS NOT NULL;
-- 4. Drop board column from offers
ALTER TABLE offers DROP COLUMN board;
