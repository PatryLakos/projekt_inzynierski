import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchOffers } from "../api/offers";
import OfferCard from "../components/OfferCard";
import OffersFilterModal from "../components/OffersFilterModal";

export default function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get("q") || "";
  const [items, setItems] = useState(null);
  const [sortBy, setSortBy] = useState("relevance");
  const [filters, setFilters] = useState({});
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setItems(null);
    searchOffers({ q }).then(setItems);
  }, [q]);

  const filtered = useMemo(() => {
    if (!items) return null;
    let arr = [...items];
    // --- BASIC PRICE ---
    if (filters.priceMin != null) arr = arr.filter(o => o.price != null && o.price >= filters.priceMin);
    if (filters.priceMax != null) arr = arr.filter(o => o.price != null && o.price <= filters.priceMax);
    // --- RATING (reviews avg or hotel rating fallback) ---
    if (filters.ratingMin != null) arr = arr.filter(o => {
      const r = o.reviews_avg != null ? Number(o.reviews_avg) : (o.hotel_rating || o.rating || 0);
      return r >= filters.ratingMin;
    });
    // --- MIN REVIEWS COUNT ---
    if (filters.reviewsMin != null) arr = arr.filter(o => (o.reviews_count || 0) >= filters.reviewsMin);
    // --- HOTEL STARS (approx: hotel_rating or rating) ---
    if (filters.starsMin != null) {
      arr = arr.filter(o => (o.hotel_rating != null ? o.hotel_rating : (o.rating || 0)) >= filters.starsMin);
    }
    // --- BOARD ---
    if (filters.board) arr = arr.filter(o => (o.board || '').toUpperCase() === filters.board);
    // --- TRANSPORT ---
    if (filters.transport) arr = arr.filter(o => (o.default_transport || '').toLowerCase() === filters.transport.toLowerCase());
    // --- ORIGIN CITY (substring) ---
    if (filters.originCity) arr = arr.filter(o => (o.default_origin_city || '').toLowerCase().includes(filters.originCity.toLowerCase()));
    // --- DATE RANGE (default_departure_date / default_return_date) ---
    if (filters.departureFrom) arr = arr.filter(o => {
      if (!o.default_departure_date) return false;
      try { return new Date(o.default_departure_date) >= new Date(filters.departureFrom); } catch { return false; }
    });
    if (filters.departureTo) arr = arr.filter(o => {
      if (!o.default_return_date) return false;
      try { return new Date(o.default_return_date) <= new Date(filters.departureTo); } catch { return false; }
    });
    // --- AMENITIES (must include all selected) ---
    if (filters.amenities && filters.amenities.length > 0) {
      arr = arr.filter(o => {
        const am = Array.isArray(o.amenities) ? o.amenities : [];
        return filters.amenities.every(x => am.includes(x));
      });
    }
    switch (sortBy) {
      case "priceAsc": arr.sort((a,b)=> (a.price ?? Infinity)-(b.price ?? Infinity)); break;
      case "priceDesc": arr.sort((a,b)=> (b.price ?? -Infinity)-(a.price ?? -Infinity)); break;
      case "ratingDesc": arr.sort((a,b)=> {
        const ar = a.reviews_avg != null ? Number(a.reviews_avg) : (a.hotel_rating || a.rating || 0);
        const br = b.reviews_avg != null ? Number(b.reviews_avg) : (b.hotel_rating || b.rating || 0);
        return br - ar;
      }); break;
      default: break;
    }
    return arr;
  }, [items, filters, sortBy]);

  // dynamic amenity list (top unique amenities across loaded items)
  const availableAmenities = useMemo(() => {
    if (!items) return [];
    const map = new Map();
    for (const it of items) {
      const arr = Array.isArray(it.amenities) ? it.amenities : [];
      for (const a of arr) {
        map.set(a, (map.get(a) || 0) + 1);
      }
    }
    return [...map.entries()].sort((a,b)=> b[1]-a[1]).map(e=> e[0]).slice(0,40);
  }, [items]);

  return (
    <section className="search-results container">
      <div className="search-header">
        <h2 className="section-title">
          Wyniki {q && <>dla: „{q}”</>}
        </h2>
        <p className="search-count">{filtered?.length ?? 0} ofert</p>
      </div>

      <div className="search-toolbar" style={{ display:'flex', gap:12, alignItems:'center', margin:'12px 0 18px' }}>
        <button type="button" className="button ghost" onClick={()=>setShowFilters(true)}>
          Filtruj
          {Object.values(filters).some(v=>v) && (
            <span style={{ marginLeft:6, background:'var(--primary)', color:'#fff', padding:'2px 6px', borderRadius:8, fontSize:12 }}>
              {Object.values(filters).filter(v=>v).length}
            </span>
          )}
        </button>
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

      {!filtered && <p className="muted">Ładowanie…</p>}
      {filtered?.length === 0 && <p className="muted">Brak ofert.</p>}

      {filtered && filtered.length > 0 && (
        <div className="offers-grid">
          {filtered.map((of) => (
            <OfferCard key={of.id} offer={of} />
          ))}
        </div>
      )}

      <OffersFilterModal
        open={showFilters}
        onClose={()=>setShowFilters(false)}
        onApply={(f)=> setFilters(f)}
        initial={filters}
        availableAmenities={availableAmenities}
      />
    </section>
  );
}
