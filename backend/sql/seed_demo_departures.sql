-- Seed random departures and a booking panel for one offer
-- Safe: creates a demo offer if none exists

DO $$
DECLARE
  v_offer_id INT;
  v_base_price NUMERIC(10,2);
  v_offer2_id INT;
  v_base_price2 NUMERIC(10,2);
  i INT;
BEGIN
  -- 1) Ustal/utwórz pierwszą ofertę (jak dotychczas)
  SELECT id, price INTO v_offer_id, v_base_price
  FROM offers
  ORDER BY id
  LIMIT 1;

  IF v_offer_id IS NULL THEN
    INSERT INTO offers (
      title, description, location, price, currency, board, rating,
      image, images, lat, lon, amenities, attractions,
      capacity, host_user_id, active
    ) VALUES (
      'Testowa oferta',
      'Demo oferta do podglądu terminów i cen. Plaża, basen, Wi‑Fi.',
      'Grecja · Rodos',
      2999,
      'PLN',
      'AI',
      4.5,
      NULL,
      '[]'::jsonb,
      36.434,
      28.217,
      '["pool","beach","wifi"]'::jsonb,
      '[]'::jsonb,
      4,
      NULL,
      TRUE
    ) RETURNING id, price INTO v_offer_id, v_base_price;
  END IF;

  -- 2) Dodaj losowe terminy dla pierwszej oferty (mix transportów)
  FOR i IN 0..7 LOOP
    INSERT INTO offer_departures (
      offer_id, departure_date, return_date,
      price_per_person, currency,
      origin_city, transport,
      seats_total, seats_sold, meta
    ) VALUES (
      v_offer_id,
      (NOW()::date + (i * 7)),
      (NOW()::date + (i * 7) + 7),
      ROUND(v_base_price * (1 + (random()*0.30 - 0.15))::numeric, 2),
      'PLN',
      (ARRAY['Warszawa','Kraków','Gdańsk','Wrocław','Poznań'])[1 + FLOOR(random()*5)::INT],
      (ARRAY['Samolot','Autokar','Własny dojazd'])[1 + FLOOR(random()*3)::INT],
      20 + FLOOR(random()*30)::INT,
      FLOOR(random()*5)::INT,
      jsonb_build_object('airline','DemoAir','flight_no', 'DA' || (100 + FLOOR(random()*900))::INT)
    )
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- 3) Znajdź/utwórz DRUGĄ ofertę
  SELECT id, price INTO v_offer2_id, v_base_price2
  FROM offers
  ORDER BY id
  OFFSET 1 LIMIT 1;

  IF v_offer2_id IS NULL THEN
    INSERT INTO offers (
      title, description, location, price, currency, board, rating,
      image, images, lat, lon, amenities, attractions,
      capacity, host_user_id, active
    ) VALUES (
      'Testowa oferta 2',
      'Druga demo oferta z terminami tylko samolotem.',
      'Hiszpania · Majorka',
      3499,
      'PLN',
      'HB',
      4.4,
      NULL,
      '[]'::jsonb,
      39.695,
      3.017,
      '["pool","beach","wifi"]'::jsonb,
      '[]'::jsonb,
      4,
      NULL,
      TRUE
    ) RETURNING id, price INTO v_offer2_id, v_base_price2;
  END IF;

  -- 4) Dodaj losowe terminy dla DRUGIEJ oferty, TYLKO 'Samolot'
  FOR i IN 0..7 LOOP
    INSERT INTO offer_departures (
      offer_id, departure_date, return_date,
      price_per_person, currency,
      origin_city, transport,
      seats_total, seats_sold, meta
    ) VALUES (
      v_offer2_id,
      (NOW()::date + (i * 7)),
      (NOW()::date + (i * 7) + 7),
      ROUND(v_base_price2 * (1 + (random()*0.30 - 0.15))::numeric, 2),
      'PLN',
      (ARRAY['Warszawa','Kraków','Gdańsk','Wrocław','Poznań'])[1 + FLOOR(random()*5)::INT],
      'Samolot',
      20 + FLOOR(random()*30)::INT,
      FLOOR(random()*5)::INT,
      jsonb_build_object('airline','DemoAir','flight_no', 'DA' || (100 + FLOOR(random()*900))::INT)
    )
    ON CONFLICT DO NOTHING;
  END LOOP;
END$$;