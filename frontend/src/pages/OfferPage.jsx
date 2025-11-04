import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getOffer } from "../api/offers";
import WeatherWidget from "../components/WeatherWidget";
import MapWidget from "../components/MapWidget";

const AMENITY_META = {
  pool: { label: "Basen", icon: "🏊" },
  kidsPool: { label: "Basen dla dzieci", icon: "🛝" },
  beach: { label: "Plaża", icon: "🏖️" },
  wifi: { label: "Wi-Fi", icon: "📶" },
  ac: { label: "Klimatyzacja", icon: "❄️" },
  spa: { label: "SPA", icon: "💆" },
  sauna: { label: "Sauna", icon: "🧖" },
  hammam: { label: "Hammam", icon: "🧖‍♂️" },
  gym: { label: "Siłownia", icon: "🏋️" },
  parking: { label: "Parking", icon: "🅿️" },
  airportTransfer: { label: "Transfer lotniskowy", icon: "🛬" },
  wheelchair: { label: "Udog. dla niepełnosprawnych", icon: "♿" },
  nonSmoking: { label: "Pokoje dla niepalących", icon: "🚭" },
  pets: { label: "Zwierzęta mile widziane", icon: "🐾" },
  restaurant: { label: "Restauracja", icon: "🍽️" },
  aLaCarte: { label: "Restauracje à la carte", icon: "🍱" },
  bar: { label: "Bar", icon: "🍹" },
  coffeeTea: { label: "Kawa/herbata w pokoju", icon: "☕" },
  minibar: { label: "Minibar", icon: "🥤" },
  roomService: { label: "Room service", icon: "🛎️" },
  laundry: { label: "Pralnia", icon: "🧺" },
  waterSports: { label: "Sporty wodne", icon: "🚤" },
  diving: { label: "Nurkowanie", icon: "🤿" },
  tennis: { label: "Kort tenisowy", icon: "🎾" },
  balcony: { label: "Balkon/taras", icon: "🛋️" },
  seaView: { label: "Widok na morze", icon: "🌅" },
  tv: { label: "TV satelitarna", icon: "📺" },
  safe: { label: "Sejf", icon: "🔒" },
  hairdryer: { label: "Suszarka", icon: "💇‍♀️" },
};

export default function OfferPage() {
  const { id } = useParams();
  const nav = useNavigate();

  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState("photos");

  // Booking state (prawy panel)
  const [guests, setGuests] = useState(2);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [transport, setTransport] = useState("Samolot");
  const [city, setCity] = useState("Warszawa");
  const [board, setBoard] = useState("HB");
  const [showSummary, setShowSummary] = useState(false);

  const nights = useMemo(() => {
    if (!dateFrom || !dateTo) return 0;
    const a = new Date(dateFrom);
    const b = new Date(dateTo);
    const diff = Math.ceil((b - a) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  }, [dateFrom, dateTo]);

  const basePerPerson = useMemo(() => Number(offer?.price || 0), [offer]);
  const total = useMemo(
    () => basePerPerson * Math.max(1, guests),
    [basePerPerson, guests]
  );

  const tabs = useMemo(
    () => [
      { id: "opis", label: "Opis oferty" },
      { id: "weather", label: "Pogoda" },
      { id: "mapa", label: "Mapa" },
      { id: "attractions", label: "Co ciekawego?" },
      { id: "reviews", label: "Opinie" },
    ],
    []
  );

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getOffer(id)
      .then((o) => {
        if (!alive) return;
        setOffer(o);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        nav("/search");
      });
    return () => {
      alive = false;
    };
  }, [id, nav]);

  // If offer has fixed dates from admin panel, prefill and lock them
  useEffect(() => {
    if (!offer) return;
    const norm = (d) => (typeof d === 'string' ? d.slice(0,10) : '');
    if (offer.start_date) setDateFrom(norm(offer.start_date));
    if (offer.end_date) setDateTo(norm(offer.end_date));
  }, [offer]);

  const gallery = useMemo(() => {
    if (!offer) return [];
    const imgs = Array.isArray(offer.images) ? offer.images.filter(Boolean) : [];
    if (imgs.length) return imgs;
    const seed = encodeURIComponent((offer.title || "offer").replace(/\s+/g, "-"));
    const base = offer.image || `https://picsum.photos/seed/${seed}/1200/800`;
    return [
      base,
      `https://picsum.photos/seed/${seed}-2/1200/800`,
      `https://picsum.photos/seed/${seed}-3/1200/800`,
      `https://picsum.photos/seed/${seed}-4/1200/800`,
      `https://picsum.photos/seed/${seed}-5/1200/800`,
    ];
  }, [offer]);

  useEffect(() => {
    const els = tabs.map((t) => document.getElementById(t.id)).filter(Boolean);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const topMost = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (topMost?.target?.id) setActiveId(topMost.target.id);
      },
      { root: null, rootMargin: "-30% 0px -60% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [tabs, loading]);

  const goTo = (targetId) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Full-width gallery scroll
  const trackRef = useRef(null);
  const scrollByStep = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.round(el.clientWidth * 0.9) * dir;
    el.scrollBy({ left: step, behavior: "smooth" });
  };

  if (loading) {
    return (
      <section className="container" style={{ padding: "40px 0" }}>
        <div className="skeleton-hero" />
        <div className="offer-grid">
          <div className="skeleton-card" />
          <div className="skeleton-aside" />
        </div>
      </section>
    );
  }

  if (!offer) return null;

  const ratingValue = Number(offer.rating || 4).toFixed(1);
  const starCount = Math.max(1, Math.min(5, Math.round(offer.rating || 4)));
  const maxGuests = Math.max(1, Number(offer.capacity || 4));
  const dateFromLocked = Boolean(offer.start_date);
  const dateToLocked = Boolean(offer.end_date);

  return (
    <>
      {/* Header */}
      <section className="container" style={{ paddingTop: 16, paddingBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h1 className="offer-title-lg" style={{ margin: 0 }}>{offer.title}</h1>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span className="muted">({ratingValue})</span>
            <div aria-label={`Ocena ${ratingValue} na 5`} style={{ display: "flex", gap: 2 }}>
              {Array.from({ length: starCount }).map((_, i) => (
                <span key={i} aria-hidden>⭐</span>
              ))}
            </div>
          </div>
        </div>
        <p className="muted" style={{ margin: "6px 0 0" }}>{offer.location}</p>
      </section>

      {/* Galeria */}
      <section id="photos" className="offer-anchor bleed">
        <div className="gallery-full">
          <button className="gallery-btn left" onClick={() => scrollByStep(-1)}>‹</button>
          <div className="gallery-track" ref={trackRef}>
            {gallery.map((src, i) => (
              <img key={i} src={src} alt={`${offer.title} ${i + 1}`} className="gallery-img" />
            ))}
          </div>
          <button className="gallery-btn right" onClick={() => scrollByStep(1)}>›</button>
        </div>
      </section>

      {/* Subnav */}
      <div className="offer-subnav">
        <div className="container offer-subnav-inner">
          {tabs.map((t) => (
            <a
              key={t.id}
              href={`#${t.id}`}
              onClick={(e) => { e.preventDefault(); goTo(t.id); }}
              className={activeId === t.id ? "active" : ""}
            >
              {t.label}
            </a>
          ))}
        </div>
      </div>

      {/* Layout: treść po lewej, rezerwacja po prawej */}
      <div className="offer-shell container">
        {/* LEWA kolumna – treść */}
        <article className="offer-main">
          <div className="vstack">
            {/* Opis + udogodnienia */}
            <div className="card offer-anchor" id="opis">
              <div className="card-body offer-content">
                <section className="offer-section">
                  <h3 className="offer-section-title">Opis oferty</h3>

                  <div className="tags-row">
                    <span className="amenity">Wyżywienie: <strong>{(() => {
                      switch (offer.board) {
                        case 'BB': return 'Śniadania (BB)';
                        case 'HB': return 'HB';
                        case 'FB': return 'FB';
                        case 'AI': return 'All inclusive';
                        case 'UAI': return 'Ultra All inclusive';
                        default: return 'All inclusive';
                      }
                    })()}</strong></span>
                    <span className="amenity">Długość pobytu: <strong>7 nocy</strong></span>
                    <span className="amenity">Dojazd: <strong>Samolot</strong></span>
                  </div>

                  <div className="offer-description">
                    {offer.description.split("\n").map((line, i) =>
                      line.trim() ? <p key={i}>{line}</p> : <br key={i} />
                    )}
                  </div>

                  <p>{offer.description || "Opis w przygotowaniu."}</p>
                </section>

                <section className="offer-section" id="amenities">
                  <h3 className="offer-section-title">Udogodnienia</h3>
                  <div className="amenities">
                    {(offer.amenities?.length
                      ? offer.amenities
                      : [
                          "pool", "kidsPool", "beach", "wifi", "ac", "spa", "restaurant",
                          "aLaCarte", "bar", "waterSports", "diving", "tennis",
                          "airportTransfer", "parking", "wheelchair", "nonSmoking",
                          "coffeeTea", "minibar", "roomService", "laundry",
                          "balcony", "seaView", "tv", "safe", "hairdryer"
                        ]
                    ).map((k) => {
                      const a = AMENITY_META[k] || { label: k, icon: "•" };
                      return (
                        <span key={k} className="amenity">
                          <span aria-hidden style={{ marginRight: 6 }}>{a.icon}</span>
                          {a.label}
                        </span>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>

            {/* Pogoda */}
            <section className="offer-section offer-anchor plain" id="weather">
              <h3 className="offer-section-title">Pogoda</h3>
              <div className="plain-block">
                <WeatherWidget
                  query={(offer.location || "").split("·").reverse().join(", ").trim()}
                  lat={offer.lat}
                  lon={offer.lon}
                  days={5}
                />
              </div>
            </section>

            {/* Mapa */}
            <section className="offer-section offer-anchor plain" id="mapa">
              <h3 className="offer-section-title">Mapa</h3>
              <div className="plain-block">
                <MapWidget
                  title={offer.title}
                  query={(offer.location || "").split("·").reverse().join(", ").trim()}
                  lat={offer.lat}
                  lon={offer.lon}
                  zoom={12}
                />
              </div>
            </section>

            {/* Co ciekawego? */}
            <div className="card offer-anchor" id="attractions">
              <div className="card-body">
                <h3 className="offer-section-title">Co ciekawego?</h3>
                {offer.attractions?.length ? (
                  <ul className="poi-list">
                    {offer.attractions.map((a, i) => (
                      <li key={i} className="poi-item">
                        <div className="poi-icon" aria-hidden>📍</div>
                        <div className="poi-content">
                          <div className="poi-title">
                            {a.title}{" "}
                            {a.distance && <span className="poi-distance">{a.distance}</span>}
                          </div>
                          {a.desc && <p>{a.desc}</p>}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">Brak dodanych atrakcji dla tej oferty.</p>
                )}
              </div>
            </div>

            {/* Opinie */}
            <div className="card offer-anchor" id="reviews">
              <div className="card-body">
                <h3 className="offer-section-title" style={{ marginBottom: 8 }}>Opinie</h3>
                {(() => {
                  const reviews = offer.reviews || [];
                  if (reviews.length === 0) {
                    return <p className="muted">Brak opinii dla tej oferty.</p>;
                  }
                  const avg =
                    Math.round(
                      (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length) * 10
                    ) / 10;

                  return (
                    <>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          marginBottom: 12,
                        }}
                      >
                        <div style={{ fontWeight: 800, fontSize: 22 }}>
                          {avg.toFixed(1)}{" "}
                          <span className="muted" style={{ fontSize: 14 }}>/ 5</span>
                        </div>
                        <div
                          aria-label={`Średnia ${avg} na 5`}
                          style={{ display: "flex", gap: 4 }}
                        >
                          {Array.from({
                            length: Math.max(1, Math.min(5, Math.round(avg))),
                          }).map((_, i) => (
                            <span key={i} aria-hidden>
                              ⭐
                            </span>
                          ))}
                        </div>
                        <span className="muted">({reviews.length} opinii)</span>
                      </div>

                      <ul
                        className="review-list"
                        style={{
                          listStyle: "none",
                          padding: 0,
                          margin: 0,
                          display: "grid",
                          gap: 12,
                        }}
                      >
                        {reviews.map((r) => (
                          <li
                            key={r.id}
                            className="review-item"
                            style={{
                              border: "1px solid var(--border)",
                              background: "var(--surface)",
                              borderRadius: 12,
                              padding: 12,
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                gap: 12,
                                alignItems: "flex-start",
                              }}
                            >
                              <div
                                className="avatar"
                                aria-hidden
                                style={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: "50%",
                                  background: "var(--elev)",
                                  display: "grid",
                                  placeItems: "center",
                                  fontWeight: 700,
                                }}
                              >
                                {r.author?.[0]?.toUpperCase() || "?"}
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div
                                  style={{
                                    display: "flex",
                                    gap: 8,
                                    alignItems: "center",
                                    flexWrap: "wrap",
                                  }}
                                >
                                  <strong>{r.author || "Gość"}</strong>
                                  <span className="muted" style={{ fontSize: 12 }}>
                                    {r.date}
                                  </span>
                                  <span
                                    style={{ marginLeft: "auto" }}
                                    aria-label={`Ocena ${r.rating} na 5`}
                                  >
                                    {Number(r.rating).toFixed(1)} ⭐
                                  </span>
                                </div>
                                <p style={{ margin: "6px 0 0" }}>{r.text}</p>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </article>

        {/* PRAWA kolumna – sticky rezerwacja */}
        <aside className="booking-right">
          <div className="booking-card">
            <div className="card-body">
              <label className="label">Goście</label>
              <select
                className="select"
                value={Math.min(guests, maxGuests)}
                onChange={(e) => setGuests(Number(e.target.value))}
              >
                {Array.from({ length: maxGuests }).map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1} {i + 1 === 1 ? "dorosły" : "dorosłych"}
                  </option>
                ))}
              </select>

              <label className="label" style={{ marginTop: 10 }}>Termin</label>
              <div className="row">
                <input
                  className="input"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  disabled={dateFromLocked}
                />
                <input
                  className="input"
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  disabled={dateToLocked}
                />
              </div>


              <label className="label" style={{ marginTop: 10 }}>Transport</label>
              <select className="select" value={transport} onChange={(e) => setTransport(e.target.value)}>
                <option>Samolot</option>
                <option>Autokar</option>
                <option>Własny dojazd</option>
              </select>

              <label className="label" style={{ marginTop: 10 }}>Wylot z</label>
              <select className="select" value={city} onChange={(e) => setCity(e.target.value)}>
                <option>Warszawa</option>
                <option>Kraków</option>
                <option>Gdańsk</option>
                <option>Wrocław</option>
                <option>Poznań</option>
              </select>

              <label className="label" style={{ marginTop: 10 }}>Wyżywienie</label>
              <select className="select" value={board} onChange={(e) => setBoard(e.target.value)}>
                <option value="BB">Śniadania (BB)</option>
                <option value="HB">Śniadania i obiadokolacje (HB)</option>
                <option value="AI">All Inclusive (AI)</option>
              </select>

              <div className="booking-price">
                {total.toLocaleString("pl-PL")} zł
                <div className="muted" style={{ fontSize: 12 }}>
                  {nights > 0 ? `/${guests} os., ${nights} nocy` : "/za wszystkich"}
                </div>
              </div>

              <button className="button primary" style={{ width: "100%" }}>
                Zarezerwuj
              </button>

              <details
                className="summary"
                open={showSummary}
                onToggle={(e) => setShowSummary(e.currentTarget.open)}
                style={{ marginTop: 12 }}
              >
                <summary>Podsumowanie ceny</summary>
                <div className="summary-box">
                  <div className="summary-row">
                    <span>Cena bazowa</span>
                    <span>{basePerPerson.toLocaleString("pl-PL")} zł / os.</span>
                  </div>
                  <div className="summary-row">
                    <span>Goście</span>
                    <span>{guests}</span>
                  </div>
                  {nights > 0 && (
                    <div className="summary-row">
                      <span>Liczba nocy</span>
                      <span>{nights}</span>
                    </div>
                  )}
                  <div className="summary-row total">
                    <span>Razem</span>
                    <span>{total.toLocaleString("pl-PL")} zł</span>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
