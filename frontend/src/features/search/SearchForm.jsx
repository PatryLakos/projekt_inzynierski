import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function SearchForm() {
  const nav = useNavigate();

  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [guests, setGuests] = useState(2);

  const [openDest, setOpenDest] = useState(false);

  const DESTINATIONS = ["Egipt", "Grecja", "Hiszpania", "Turcja", "Tunezja"];

  const submit = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();

    if (q.trim() !== "") p.set("q", q.trim());
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    p.set("guests", String(guests));

    nav(`/search?${p.toString()}`);
  };

  const dateLabel =
    from || to
      ? `${from || "?"}${to ? ` – ${to}` : ""}`
      : "Dowolnie";

  return (
    <form onSubmit={submit} className="search-form">
      <div className="search-bar">
        {/* DOKĄD */}
        <div
          className="search-item search-item-clickable"
          onClick={() => setOpenDest((v) => !v)}
        >
          <span className="search-label">Dokąd</span>
          <div className="search-value">
            {q || "Dowolnie"}
          </div>
        </div>

        {/* KIEDY I NA ILE */}
        <div className="search-item">
          <span className="search-label">Kiedy i na ile</span>
          <div className="search-value search-dates">
            <input
              className="search-input-plain"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
            <span style={{ padding: "0 4px" }}>–</span>
            <input
              className="search-input-plain"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
        </div>

        {/* ILE OSÓB */}
        <div className="search-item">
          <span className="search-label">Ile osób</span>
          <div className="search-value">
            <input
              className="search-input-plain"
              type="number"
              min={1}
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
            />
          </div>
        </div>

        {/* PRZYCISK SZUKAJ */}
        <div className="search-button-wrap">
          <button type="submit" className="button search-button">
            Szukaj
          </button>
        </div>
      </div>

      {/* DROPDOWN DOKĄD */}
      {openDest && (
        <div className="search-dest-dropdown">
          <div
            style={{
              padding: "10px 14px",
              fontWeight: 600,
              borderBottom: "1px solid var(--border)",
            }}
          >
            Wybierz kierunek
          </div>

          {DESTINATIONS.map((d) => (
            <button
              key={d}
              type="button"
              className="dropdown-item"
              onClick={() => {
                setQ(d);
                setOpenDest(false);
              }}
            >
              {d}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}
