# Frontend (React)

Interfejs użytkownika dla aplikacji wakacyjnej. Zawiera strony: wyszukiwarka, oferty, szczegóły oferty, zamówienie, profil użytkownika, moje rezerwacje, pomoc/FAQ oraz panel administracyjny.

## Wymagania
- Node.js `>= 18`

## Instalacja
```bash
npm install
```

## Uruchomienie w trybie deweloperskim
```bash
npm start
```
Domyślnie aplikacja jest dostępna pod `http://localhost:5173` (Vite) albo `http://localhost:3000` (CRA w zależności od konfiguracji). Backend nasłuchuje na `http://localhost:5000`.

## Budowanie produkcyjne
```bash
npm run build
```
Wynik znajduje się w katalogu `build/`. Możesz go serwować statycznie (np. nginx) lub podpiąć pod hosting.

## Konfiguracja
- Adres backendu: zmienna `CLIENT_ORIGIN` po stronie backendu oraz odpowiednie endpointy w `src/api/*`.
- Autoryzacja: JWT – token jest zapisywany w kontekście (`src/features/auth/AuthContext.jsx`) i przekazywany w nagłówku `Authorization: Bearer <token>`.

## Struktura katalogów
- `src/pages/` – widoki stron (Home, Search, Offer, Checkout, Profile, Admin, itp.)
- `src/components/` – komponenty współdzielone (Navbar, Layout, karty ofert, karuzele)
- `src/api/` – klient HTTP i moduły API (offers, bookings, auth, admin)
- `src/features/` – logika domenowa (auth, search, booking)
- `src/lib/` – konfiguracje/tematy (np. `theme.js`)
- `src/index.css` – globalne style (w tym klasy statusów rezerwacji)

## Testy
```bash
npm test
```
(opcjonalne – testy jednostkowe skonfigurowane w projekcie)

## Najczęstsze problemy
- Brak połączenia z backendem: sprawdź `PORT` i `CLIENT_ORIGIN` po stronie backendu oraz adresy w `src/api/client.js`.
- Błędy CORS: upewnij się, że backend ma poprawnie ustawione `cors()`.

## Licencja
Projekt na potrzeby pracy inżynierskiej.
