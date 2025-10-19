import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function SearchForm() {
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [guests, setGuests] = useState(2);

  const submit = (e) => {
    e.preventDefault();
    const p = new URLSearchParams({ q, from, to, guests: String(guests) });
    nav(`/search?${p.toString()}`);
  };

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
      <input className="input" placeholder="Kierunek lub hotel" value={q} onChange={(e)=>setQ(e.target.value)} />
      <div className="search-row">
        <input className="input" type="date" value={from} onChange={(e)=>setFrom(e.target.value)} />
        <input className="input" type="date" value={to} onChange={(e)=>setTo(e.target.value)} />
        <input className="input" type="number" min={1} value={guests} onChange={(e)=>setGuests(e.target.value)} />
      </div>
      <button type="submit" className="button">Szukaj</button>
    </form>
  );
}
