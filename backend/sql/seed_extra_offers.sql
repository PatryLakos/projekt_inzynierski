-- Seed 3 additional offers + sample departures
-- Safe to re-run: checks by unique titles and avoids duplications

DO $$
DECLARE
  v_offer1_id INT;
  v_offer2_id INT;
  v_offer3_id INT;
  v_dep_id INT;
BEGIN
  -- Offer 1: Azure Bay Resort (Greece - Zakynthos)
  SELECT id INTO v_offer1_id FROM offers WHERE title = 'Azure Bay Resort';
  IF v_offer1_id IS NULL THEN
    INSERT INTO offers (
      title, description, location, rating,
      image, images, lat, lon, amenities, attractions,
      capacity, host_user_id, active
    ) VALUES (
      'Azure Bay Resort',
      'Kameralny resort nad zatoką z piaszczystą plażą, zielonym ogrodem i spokojną atmosferą. Idealny na rodzinny wypoczynek: baseny, strefa spa, siłownia oraz bogate zaplecze gastronomiczne.',
      'Grecja - Zakynthos',
      4.4,
      'https://picsum.photos/id/1018/1200/800',
      '["https://picsum.photos/id/1015/1200/800","https://picsum.photos/id/1016/1200/800"]'::jsonb,
      37.788,
      20.899,
      '["pool","wifi","beach","gym","bar","parking","spa"]'::jsonb,
      jsonb_build_array(
        jsonb_build_object('title','Zatoka Laganas','desc','Słynna zatoka z piaszczystą plażą i żółwiami Caretta caretta. Rejsy z przeszklonym dnem i spokojne wody dla rodzin.','distance','8 km'),
        jsonb_build_object('title','Błękitne Groty','desc','Naturalne skalne formacje i jaskinie o intensywnie błękitnej barwie wody.','distance','24 km')
      ),
      4,
      NULL,
      TRUE
    ) RETURNING id INTO v_offer1_id;

    -- Departures for offer 1
    INSERT INTO offer_departures (
      offer_id, departure_date, return_date, price_per_person, currency,
      origin_city, transport, board, seats_total, seats_sold, meta
    ) VALUES
      (v_offer1_id, (NOW()::date + 20), (NOW()::date + 27), 4199.00, 'PLN', 'Warszawa', 'Samolot', 'HB', 40, 5, jsonb_build_object('airline','BlueWings','flight_no','BW412')),
      (v_offer1_id, (NOW()::date + 34), (NOW()::date + 41), 4050.00, 'PLN', 'Kraków',  'Samolot', 'HB', 35, 3, jsonb_build_object('airline','SkyJet','flight_no','SJ208')),
      (v_offer1_id, (NOW()::date + 48), (NOW()::date + 55), 3990.00, 'PLN', 'Gdańsk',  'Samolot', 'HB', 30, 2, jsonb_build_object('airline','EuroAir','flight_no','EA175'))
    ON CONFLICT DO NOTHING;

    -- Set default departure as the earliest
    UPDATE offers o
    SET default_departure_id = d.id
    FROM LATERAL (
      SELECT id FROM offer_departures
      WHERE offer_id = v_offer1_id
      ORDER BY departure_date ASC
      LIMIT 1
    ) d
    WHERE o.id = v_offer1_id;
  END IF;

  -- Offer 2: Costa Verde Club (Spain - Costa Brava)
  SELECT id INTO v_offer2_id FROM offers WHERE title = 'Costa Verde Club';
  IF v_offer2_id IS NULL THEN
    INSERT INTO offers (
      title, description, location, rating,
      image, images, lat, lon, amenities, attractions,
      capacity, host_user_id, active
    ) VALUES (
      'Costa Verde Club',
      'Rozległy kompleks blisko plaży na Costa Brava. Bogata infrastruktura sportowa, animacje i kuchnia śródziemnomorska sprawiają, że to doskonały wybór dla par i rodzin.',
      'Hiszpania - Costa Brava',
      4.2,
      'https://picsum.photos/id/1022/1200/800',
      '["https://picsum.photos/id/1023/1200/800","https://picsum.photos/id/1024/1200/800"]'::jsonb,
      41.700,
      2.850,
      '["pool","wifi","beach","minibar","roomService","bar","parking"]'::jsonb,
      jsonb_build_array(
        jsonb_build_object('title','Lloret de Mar Promenada','desc','Nadmorska promenada z licznymi knajpkami i punktami widokowymi.','distance','1.5 km'),
        jsonb_build_object('title','Ogrody Santa Clotilde','desc','Tarasowe ogrody z widokiem na morze, idealne na spacer.','distance','3 km')
      ),
      3,
      NULL,
      TRUE
    ) RETURNING id INTO v_offer2_id;

    -- Departures for offer 2
    INSERT INTO offer_departures (
      offer_id, departure_date, return_date, price_per_person, currency,
      origin_city, transport, board, seats_total, seats_sold, meta
    ) VALUES
      (v_offer2_id, (NOW()::date + 14), (NOW()::date + 21), 3650.00, 'PLN', 'Warszawa', 'Samolot', 'AI', 45, 6, jsonb_build_object('airline','Iberia','flight_no','IB532')),
      (v_offer2_id, (NOW()::date + 28), (NOW()::date + 35), 3490.00, 'PLN', 'Poznań',  'Samolot', 'AI', 38, 4, jsonb_build_object('airline','SunAir','flight_no','SA224')),
      (v_offer2_id, (NOW()::date + 42), (NOW()::date + 49), 3720.00, 'PLN', 'Wrocław', 'Samolot', 'AI', 32, 2, jsonb_build_object('airline','SkyJet','flight_no','SJ316'))
    ON CONFLICT DO NOTHING;

    UPDATE offers o
    SET default_departure_id = d.id
    FROM LATERAL (
      SELECT id FROM offer_departures
      WHERE offer_id = v_offer2_id
      ORDER BY departure_date ASC
      LIMIT 1
    ) d
    WHERE o.id = v_offer2_id;
  END IF;

  -- Offer 3: Nubian Sands Retreat (Egypt - Hurghada)
  SELECT id INTO v_offer3_id FROM offers WHERE title = 'Nubian Sands Retreat';
  IF v_offer3_id IS NULL THEN
    INSERT INTO offers (
      title, description, location, rating,
      image, images, lat, lon, amenities, attractions,
      capacity, host_user_id, active
    ) VALUES (
      'Nubian Sands Retreat',
      'Elegancki hotel w stylu nubijskim przy prywatnej plaży z rafą. Dla aktywnych: centrum sportów wodnych, siłownia i strefa wellness.','Egipt - Hurghada',
      4.6,
      'https://picsum.photos/id/1035/1200/800',
      '["https://picsum.photos/id/1036/1200/800","https://picsum.photos/id/1037/1200/800"]'::jsonb,
      27.257,
      33.812,
      '["spa","wifi","beach","bar","parking","gym","pool"]'::jsonb,
      jsonb_build_array(
        jsonb_build_object('title','Marina w Hurghadzie','desc','Spacerowa marina z restauracjami i wieczorną atmosferą.','distance','7 km'),
        jsonb_build_object('title','Snorkeling przy rafie','desc','Łatwy dostęp do rafy z plaży; bogactwo kolorowych ryb.','distance','0.2 km')
      ),
      4,
      NULL,
      TRUE
    ) RETURNING id INTO v_offer3_id;

    -- Departures for offer 3
    INSERT INTO offer_departures (
      offer_id, departure_date, return_date, price_per_person, currency,
      origin_city, transport, board, seats_total, seats_sold, meta
    ) VALUES
      (v_offer3_id, (NOW()::date + 10), (NOW()::date + 17), 2990.00, 'PLN', 'Warszawa', 'Samolot', 'UAI', 50, 8, jsonb_build_object('airline','NileAir','flight_no','NA714')),
      (v_offer3_id, (NOW()::date + 24), (NOW()::date + 31), 2875.00, 'PLN', 'Katowice','Samolot', 'UAI', 44, 5, jsonb_build_object('airline','BlueWings','flight_no','BW268')),
      (v_offer3_id, (NOW()::date + 38), (NOW()::date + 45), 3050.00, 'PLN', 'Gdańsk',  'Samolot', 'UAI', 36, 3, jsonb_build_object('airline','EuroAir','flight_no','EA441'))
    ON CONFLICT DO NOTHING;

    UPDATE offers o
    SET default_departure_id = d.id
    FROM LATERAL (
      SELECT id FROM offer_departures
      WHERE offer_id = v_offer3_id
      ORDER BY departure_date ASC
      LIMIT 1
    ) d
    WHERE o.id = v_offer3_id;
  END IF;
END$$;
