# Aplikacja Wakacyjna

Kompletny projekt składający się z frontendu (React) i backendu (Express + Postgres). Celem aplikacji jest przeglądanie ofert wycieczek, składanie rezerwacji, zarządzanie kontem użytkownika oraz obsługa pytań do wsparcia.

## Wymagania
- Node.js `>= 18`
- PostgreSQL (np. Neon)

## Szybki start
```bash
# Backend
cd backend
npm install
npm run db:init
npm run dev

# Frontend (w osobnym terminalu)
cd ../frontend
npm install
npm start
```

## Struktura projektu
- `backend/` – API, logika serwera, schemat bazy (`sql/init.sql`), middleware, trasy
- `frontend/` – aplikacja React, komponenty, strony, klient API
- `README.md` – ten plik (opis całości)

## Funkcje
- Oferty: lista ofert, szczegóły, terminy wylotów, filtry
- Rezerwacje: składanie zamówienia, płatność (rejestr w tabeli `payments`), statusy (zaplanowana/w trakcie/zakończona/anulowana)
- Konto: logowanie/rejestracja JWT, profil użytkownika, moje rezerwacje
- Opinie: recenzje ofert
- Wsparcie: pytania do administratora (`support_questions`), FAQ i panel admina

## Konfiguracja
- Backend: plik `.env` w `backend` z `DATABASE_URL`, `PORT`, `CLIENT_ORIGIN`
- Frontend: adres backendu używany w `src/api/client.js` oraz modułach API

## Uruchomienie produkcyjne
- Frontend: `npm run build` w `frontend/` generuje pliki w `build/`
- Backend: `npm start` w `backend/`

## Dodatkowe informacje
- Schemat bazy znajduje się w `backend/sql/init.sql` i zawiera m.in. tabele: `users`, `offers`, `offer_departures`, `bookings`, `booking_travellers`, `billing_addresses`, `payments`, `support_questions`, `reviews`, `favorites_offers`
- W `backend/scripts/` udostępniony jest `run-sql.js` do wygodnego wykonania plików SQL

## Licencja
Projekt edukacyjny (praca inżynierska).