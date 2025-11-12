-- Create table REVIEWS with relation to OFFERS (and optional author to USERS)
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  offer_id INT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  author_id UUID REFERENCES users(id) ON DELETE SET NULL,
  rating NUMERIC(2,1) NOT NULL CHECK (rating >= 0 AND rating <= 5),
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reviews_offer_idx ON reviews (offer_id);
