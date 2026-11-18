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
        <div>
          <h2 className="section-title">
            {q ? <>Wyniki dla: „{q}”</> : "Wyniki wyszukiwania"}
          </h2>
          <p className="search-count">Znaleziono {filtered?.length ?? 0} ofert</p>
        </div>

        <div className="search-sort">
          <span className="muted" style={{ fontSize: 13 }}>Sortuj od</span>
          <select
            className="select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="relevance">Najtrafniejsze</option>
            <option value="priceAsc">Najtańsze</option>
            <option value="priceDesc">Najdroższe</option>
            <option value="ratingDesc">Najlepiej oceniane</option>
          </select>
        </div>
      </div>

      <div className="search-layout">
        {/* LEWA KOLUMNA – FILTRY */}
        <aside className="search-filters">
          <div className="card" style={{ position: "sticky", top: "calc(var(--nav-height) + 20px)" }}>
            <div className="card-body" style={{ display: "grid", gap: 16 }}>
              <h3 style={{ margin: 0, fontSize: 17 }}>Filtry</h3>

              {/* Wszystkie filtry, jeden pod drugim */}
              <div className="filter-section">
                <h4 className="filter-section-title">Cena</h4>
                <div className="filters-grid">
                  <div className="filter-field">
                    <label htmlFor="side-f-price-min">Min</label>
                    <input
                      id="side-f-price-min"
                      className="input"
                      type="number"
                      min={0}
                      value={filters.priceMin ?? ""}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          priceMin: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                    />
                  </div>
                  <div className="filter-field">
                    <label htmlFor="side-f-price-max">Max</label>
                    <input
                      id="side-f-price-max"
                      className="input"
                      type="number"
                      min={0}
                      value={filters.priceMax ?? ""}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          priceMax: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="filter-section">
                <h4 className="filter-section-title">Oceny & Opinie</h4>
                <div className="filters-grid">
                  <div className="filter-field">
                    <label htmlFor="side-f-rating-min">Min ocena (0-10)</label>
                    <select
                      id="side-f-rating-min"
                      className="select"
                      value={filters.ratingMin ?? ""}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          ratingMin: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                    >
                      <option value="">Dowolna</option>
                      {Array.from({ length: 21 }, (_, i) => (10 - i * 0.5).toFixed(1)).map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="filter-field">
                    <label htmlFor="side-f-reviews-min">Min opinii</label>
                    <input
                      id="side-f-reviews-min"
                      className="input"
                      type="number"
                      min={0}
                      value={filters.reviewsMin ?? ""}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          reviewsMin: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                    />
                  </div>
                  <div className="filter-field">
                    <label>Min gwiazdek hotelu</label>
                    <div className="stars-select">
                      {Array.from({ length: 5 }).map((_, i) => {
                        const val = i + 1;
                        const active = (filters.starsMin ?? 0) >= val;
                        return (
                          <button
                            type="button"
                            key={val}
                            className={active ? 'star active' : 'star'}
                            onClick={() =>
                              setFilters((prev) => ({
                                ...prev,
                                starsMin: (prev.starsMin ?? 0) === val ? null : val,
                              }))
                            }
                            aria-label={`Co najmniej ${val} gwiazdek`}
                          >
                            ⭐
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="filter-section">
                <h4 className="filter-section-title">Wyżywienie</h4>
                <div className="chips-row">
                  {[
                    { value: 'BB', label: 'Śniadania (BB)' },
                    { value: 'HB', label: 'Śniadanie i obiadokolacja (HB)' },
                    { value: 'FB', label: 'Pełne wyżywienie (FB)' },
                    { value: 'AI', label: 'All Inclusive (AI)' },
                    { value: 'UAI', label: 'Ultra All Inclusive (UAI)' },
                  ].map((b) => (
                    <button
                      type="button"
                      key={b.value}
                      className={filters.board === b.value ? "chip active" : "chip"}
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          board: prev.board === b.value ? null : b.value,
                        }))
                      }
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-section">
                <h4 className="filter-section-title">Transport</h4>
                <div className="chips-row">
                  {["Samolot", "Autokar", "Dojazd wlasny"].map((t) => (
                    <button
                      type="button"
                      key={t}
                      className={filters.transport === t ? "chip active" : "chip"}
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          transport: prev.transport === t ? null : t,
                        }))
                      }
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-section">
                <h4 className="filter-section-title">Data</h4>
                <div className="filters-grid">
                  <div className="filter-field">
                    <label htmlFor="side-f-date-from">Od (wyjazd)</label>
                    <input
                      id="side-f-date-from"
                      type="date"
                      className="input"
                      value={filters.departureFrom ?? ""}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          departureFrom: e.target.value || null,
                        }))
                      }
                    />
                  </div>
                  <div className="filter-field">
                    <label htmlFor="side-f-date-to">Do (powrót)</label>
                    <input
                      id="side-f-date-to"
                      type="date"
                      className="input"
                      value={filters.departureTo ?? ""}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          departureTo: e.target.value || null,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="filter-section">
                <h4 className="filter-section-title">Miasto wylotu</h4>
                <div className="filters-grid">
                  <div className="filter-field">
                    <label htmlFor="side-f-origin">Miasto</label>
                    <input
                      id="side-f-origin"
                      className="input"
                      type="text"
                      value={filters.originCity ?? ""}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          originCity: e.target.value || null,
                        }))
                      }
                      placeholder="np. Warszawa"
                    />
                  </div>
                </div>
              </div>

              <div className="filter-section">
                <h4 className="filter-section-title">Udogodnienia</h4>
                <div className="amenities-cloud">
                  {availableAmenities.length === 0 && (
                    <p style={{ fontSize: 12, color: "var(--muted)" }}>
                      Brak danych o udogodnieniach.
                    </p>
                  )}
                  {availableAmenities.map((a) => (
                    <button
                      type="button"
                      key={a}
                      className={
                        filters.amenities && filters.amenities.includes(a)
                          ? "chip active"
                          : "chip"
                      }
                      onClick={() =>
                        setFilters((prev) => {
                          const current = prev.amenities || [];
                          const exists = current.includes(a);
                          const next = exists
                            ? current.filter((x) => x !== a)
                            : [...current, a];
                          return {
                            ...prev,
                            amenities: next.length ? next : null,
                          };
                        })
                      }
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* PRAWA KOLUMNA – LISTA OFERT */}
        <div className="search-results-list">
          {!filtered && (
            <div className="offers-list-column">
              {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton-card" />)}
            </div>
          )}
          {filtered?.length === 0 && (
            <div className="empty-state">
              <div style={{ fontSize: 34, marginBottom: 8 }}>🏝️</div>
              <strong style={{ color: "var(--text)" }}>Brak ofert spełniających kryteria</strong>
              <p style={{ margin: "6px 0 0" }}>Spróbuj zmienić filtry lub wyszukać inny kierunek.</p>
            </div>
          )}

          {filtered && filtered.length > 0 && (
            <div className="offers-list-column">
              {filtered.map((of) => (
                <OfferCard key={of.id} offer={of} className="offer-card-carousel" />
              ))}
            </div>
          )}
        </div>
      </div>

      <OffersFilterModal
        open={showFilters}
        onClose={() => setShowFilters(false)}
        onApply={(f) => setFilters(f)}
        initial={filters}
        availableAmenities={availableAmenities}
      />
    </section>
  );
}
