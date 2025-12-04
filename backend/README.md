# Backend (Express + Postgres)

Poniższy dokument opisuje sposób uruchomienia i podstawowe informacje o serwerze API backendu dla aplikacji wakacyjnej.

## Wymagania
- Node.js w wersji `>= 18`
- Baza danych PostgreSQL (np. Neon)

## Instalacja
```bash
npm install
```

## Konfiguracja środowiska
Utwórz plik `.env` w katalogu `backend` i uzupełnij zmienne:
```bash
DATABASE_URL=postgresql://neondb_owner:***@ep-...neon.tech/neondb?sslmode=require&channel_binding=require
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

## Inicjalizacja bazy danych
Możesz użyć narzędzia `psql`:
```bash
psql "$DATABASE_URL" -f sql/init.sql
```
albo skorzystać z wbudowanego skryptu (czyta dane z `.env`):
```bash
npm run db:init
```

## Uruchomienie serwera
```bash
npm run dev
# lub
npm start
```

## Kluczowe endpointy
- `GET /` → `{ ok: true }` (ping serwera)
- `POST /api/users` – tworzy użytkownika; body: `{ "email": "...", "name": "...", "password": "..." }`
- `GET /api/users` – lista użytkowników (dla admina)
- `GET /api/offers` – lista ofert
- `GET /api/bookings/mine` – moje rezerwacje użytkownika (wymaga logowania)
- `PATCH /api/bookings/:id/cancel` – anulowanie rezerwacji (z ograniczeniem czasowym)

## Struktura katalogów
- `server.js` – punkt startowy serwera
- `routes/` – moduły z trasami (offers, bookings, users, reviews, support)
- `middleware/` – middleware (autoryzacja, wymagany admin)
- `db.js` – konfiguracja połączenia z Postgres
- `sql/` – definicje schematu bazy (`init.sql`)
- `scripts/run-sql.js` – prosty uruchamiacz komend SQL z wykorzystaniem `.env`

## Uwagi
- `init.sql` zawiera kompletne definicje tabel, w tym `payments` oraz `support_questions`, oraz indeksy i triggery aktualizujące `updated_at`.
- Warto upewnić się, że `DATABASE_URL` w `.env` ma włączony `sslmode=require` przy korzystaniu z usług takich jak Neon.

## Licencja
Ten projekt jest przeznaczony do celów edukacyjnych w ramach pracy inżynierskiej.
