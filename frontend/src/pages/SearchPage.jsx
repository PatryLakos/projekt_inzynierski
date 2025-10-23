import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchOffers } from "../api/offers";
import OfferCard from "../components/OfferCard";

export default function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get("q") || "";
  const [items, setItems] = useState(null);
  const [sortBy, setSortBy] = useState("relevance");

  useEffect(() => {
    setItems(null);
    searchOffers({ q }).then(setItems);
  }, [q]);

  const sorted = useMemo(() => {
    if (!items) return null;
    const arr = [...items];
    switch (sortBy) {
      case "priceAsc":
        arr.sort((a, b) => a.price - b.price);
        break;
      case "priceDesc":
        arr.sort((a, b) => b.price - a.price);
        break;
      case "ratingDesc":
        arr.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }
    return arr;
  }, [items, sortBy]);

  return (
    <section className="search-results container">
      <div className="search-header">
        <h2 className="section-title">
          Wyniki {q && <>dla: „{q}”</>}
        </h2>
        <p className="search-count">{sorted?.length ?? 0} ofert</p>
      </div>

      <div className="search-toolbar">
        <select
          className="select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="relevance">Trafność</option>
          <option value="priceAsc">Cena ↑</option>
          <option value="priceDesc">Cena ↓</option>
          <option value="ratingDesc">Ocena</option>
        </select>
      </div>

      {!sorted && <p className="muted">Ładowanie…</p>}
      {sorted?.length === 0 && <p className="muted">Brak ofert.</p>}

      {sorted && sorted.length > 0 && (
        <div className="offers-grid">
          {sorted.map((of) => (
            <OfferCard key={of.id} offer={of} />
          ))}
        </div>
      )}
    </section>
  );
}
