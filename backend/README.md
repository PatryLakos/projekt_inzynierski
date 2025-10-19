# Backend (Express + Neon Postgres)

## 1) Install
```bash
npm i
```

## 2) Configure environment
Create `.env`:
```bash
DATABASE_URL=postgresql://neondb_owner:***@ep-...neon.tech/neondb?sslmode=require&channel_binding=require
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

## 3) Initialize database
You can run with psql:
```bash
psql "$DATABASE_URL" -f sql/init.sql
```
or use the built-in helper (uses your `.env`):
```bash
npm run db:init
```

## 4) Run the server
```bash
npm run dev
# or
npm start
```

## Test endpoints
- `GET /` → `{ ok: true }`
- `GET /api/users`
- `POST /api/users` body: `{ "email": "...", "name": "...", "password": "..." }`
