import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { getOffer, getOfferReviews, addOfferReview, getOfferDepartures, favoriteOffer, unfavoriteOffer } from "../api/offers";
import { useAuth } from "../features/auth/AuthContext";
import WeatherWidget from "../components/WeatherWidget";
import MapWidget from "../components/MapWidget";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../features/search/booking/BookingContext";

// Ikony i etykiety udogodnień
const AMENITY_META = {
  pool: { label: "Basen", icon: "🏊" },
  kidsPool: { label: "Basen dla dzieci", icon: "🧒" },
  beach: { label: "Plaża", icon: "🏖️" },
  wifi: { label: "Wi‑Fi", icon: "📶" },
  ac: { label: "Klimatyzacja", icon: "❄️" },
  spa: { label: "SPA", icon: "💆" },
  restaurant: { label: "Restauracja", icon: "🍽️" },
  aLaCarte: { label: "A la carte", icon: "🍷" },
  bar: { label: "Bar", icon: "🍹" },
  waterSports: { label: "Sporty wodne", icon: "🏄" },
  diving: { label: "Nurkowanie", icon: "🤿" },
  tennis: { label: "Kort tenisowy", icon: "🎾" },
  airportTransfer: { label: "Transfer lotniskowy", icon: "🚐" },
  parking: { label: "Parking", icon: "🅿️" },
  wheelchair: { label: "Udog. dla niepełnosp.", icon: "♿" },
  nonSmoking: { label: "Dla niepalących", icon: "🚭" },
  coffeeTea: { label: "Kawa/herbata", icon: "☕" },
  minibar: { label: "Minibar", icon: "🧊" },
  roomService: { label: "Room service", icon: "🛎️" },
  laundry: { label: "Pralnia", icon: "🧺" },
  balcony: { label: "Balkon", icon: "🧍" },
  seaView: { label: "Widok na morze", icon: "🌊" },
  tv: { label: "TV", icon: "📺" },
  safe: { label: "Sejf", icon: "🔒" },
  hairdryer: { label: "Suszarka", icon: "🌀" },
};

function formatDate(d) {
  if (!d) return "";
  try {
    const dt = new Date(d);
    return dt.toLocaleDateString("pl-PL");
  } catch {
    return d;
  }
}

function diffNights(from, to) {
  if (!from || !to) return 0;
  const a = new Date(from);
  const b = new Date(to);
  const ms = b - a;
  return ms > 0 ? Math.round(ms / (1000 * 60 * 60 * 24)) : 0;
}

function boardLabel(code) {
  switch (code) {
    case 'BB': return 'Śniadania (BB)';
    case 'HB': return 'HB';
    case 'FB': return 'FB';
    case 'AI': return 'All Inclusive';
    case 'UAI': return 'Ultra All Inclusive';
    default: return code ? code : '—';
  }
}

export default function OfferPage() {
  const { id } = useParams();
  const auth = useAuth();
  const nav = useNavigate();
  const { setSelectedOffer } = useBooking();

  // Dane oferty i stan ładowania
  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favLoading, setFavLoading] = useState(false);
  const [favError, setFavError] = useState('');

  // Zakładki i aktywna sekcja
  const [tabs] = useState([
    { id: "opis", label: "Opis" },
    { id: "weather", label: "Pogoda" },
    { id: "mapa", label: "Mapa" },
    { id: "attractions", label: "Atrakcje" },
    { id: "reviews", label: "Opinie" },
  ]);
  const [activeId, setActiveId] = useState("opis");

  // Rezerwacja – prawa kolumna
  const [guests, setGuests] = useState(2);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [transport, setTransport] = useState("Samolot");
  const [city, setCity] = useState("Warszawa");
  const [board, setBoard] = useState("AI");
  const [showSummary, setShowSummary] = useState(false);
  const [showDepartureModal, setShowDepartureModal] = useState(false);

  // Konfiguracja panelu i listy terminów (wyloty z ceną)
  const [departures, setDepartures] = useState([]);
  const [departuresLoading, setDeparturesLoading] = useState(false);
  const [selectedDeparture, setSelectedDeparture] = useState(null);

  // Opinie
  const [reviewsList, setReviewsList] = useState([]);
  const [newText, setNewText] = useState("");
  const [newRating, setNewRating] = useState(10); // skala 0-10
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");

  // Pobieranie oferty
  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const data = await getOffer(id);
        if (active) setOffer(data);
      } catch (e) {
        // Można dodać obsługę 404
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  // Pobierz terminy (wyloty) dla oferty
  useEffect(() => {
    let active = true;
    if (!id) return;
    (async () => {
      try {
        setDeparturesLoading(true);
        const deps = await getOfferDepartures(id);
        if (active) setDepartures(Array.isArray(deps) ? deps : []);
      } finally {
        if (active) setDeparturesLoading(false);
      }
    })();
    return () => { active = false; };
  }, [id]);

  // Jeśli oferta ma ustawiony domyślny termin, wybierz go automatycznie po załadowaniu listy
  useEffect(() => {
    if (!offer || !offer.default_departure_id) return;
    if (!Array.isArray(departures) || !departures.length) return;
    if (selectedDeparture) return;
    const d = departures.find((x) => Number(x.id) === Number(offer.default_departure_id));
    if (d) {
      setSelectedDeparture(d);
      const norm = (s) => (typeof s === 'string' ? s.slice(0, 10) : '');
      setDateFrom(norm(d.departure_date));
      setDateTo(norm(d.return_date));
      if (d.transport) setTransport(d.transport);
      if (d.origin_city) setCity(d.origin_city);
    }
  }, [offer, departures, selectedDeparture]);

  // Pobranie opinii
  useEffect(() => {
    let active = true;
    if (!id) return;
    getOfferReviews(id)
      .then((r) => {
        if (active) setReviewsList(Array.isArray(r) ? r : []);
      })
      .catch(() => {
        if (active) setReviewsList([]);
      });
    return () => {
      active = false;
    };
  }, [id]);

  // Wybrane wyżywienie: jeśli jest Departure -> jego board, w innym wypadku board z oferty
  useEffect(() => {
    if (selectedDeparture && selectedDeparture.board) {
      setBoard(selectedDeparture.board);
      return;
    }
    if (offer && offer.board) setBoard(offer.board);
  }, [offer, selectedDeparture]);

  // Galeria obrazków
  const gallery = useMemo(() => {
    if (!offer) return [];
    const imgs = Array.isArray(offer.images) ? offer.images.filter(Boolean) : [];
    if (imgs.length) return imgs;
    const seed = encodeURIComponent((offer.title || "offer").replace(/\s+/g, "-"));
    const base = offer.image || `https://picsum.photos/seed/${seed}/1600/1000`;
    return [
      base,
      `https://picsum.photos/seed/${seed}-2/1600/1000`,
      `https://picsum.photos/seed/${seed}-3/1600/1000`,
      `https://picsum.photos/seed/${seed}-4/1600/1000`,
      `https://picsum.photos/seed/${seed}-5/1600/1000`,
    ];
  }, [offer]);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Obserwacja sekcji dla subnava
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

  // Galeria – przewijanie
  const trackRef = useRef(null);
  const scrollByStep = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.round(el.clientWidth * 0.9) * dir;
    el.scrollBy({ left: step, behavior: "smooth" });
  };

  // Wyliczenia ceny
  const nights = useMemo(() => diffNights(dateFrom, dateTo), [dateFrom, dateTo]);
  // Cena za 1 osobę pobierana bezpośrednio z bazy (offer.price)
  const basePerPerson = useMemo(() => {
    const p = selectedDeparture?.price ?? offer?.price ?? offer?.price_per_night ?? 0;
    return Math.max(0, Number(p));
  }, [offer, selectedDeparture]);
  // Suma = cena za 1 os. * liczba osób
  const total = useMemo(() => {
    return Math.max(0, Math.round(basePerPerson * Math.max(1, guests)));
  }, [basePerPerson, guests]);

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

  // Hotel "gwiazdki" ustawiane przez admina
  const ratingValue = Number(offer.hotel_rating || offer.rating || 4).toFixed(1);
  const starCount = Math.max(1, Math.min(5, Math.round(offer.hotel_rating || offer.rating || 4)));
  // Opinie użytkowników (średnia + liczba) z agregatów API lub fallback z listy
  const reviewsAvg = offer.reviews_avg != null
    ? Number(offer.reviews_avg)
    : (reviewsList.length ? (reviewsList.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviewsList.length) : 0);
  const reviewsCount = offer.reviews_count != null ? Number(offer.reviews_count) : reviewsList.length;

  // Skala prezentacyjna 0..10 (wartości już w DB w 0..10)
  const reviewsScore10 = Math.round(reviewsAvg * 10) / 10;
    function reviewLabel(score10) {
      if (score10 == null || Number.isNaN(score10) || score10 <= 0) return 'Brak opinii';
      if (score10 >= 9) return 'Fantastyczny';
      if (score10 >= 8) return 'Bardzo dobry';
      if (score10 >= 6) return 'Dobry';
      if (score10 >= 4) return 'Średni';
      return 'Słaby';
    }
  const maxGuests = Math.max(1, Number(offer.capacity || 4));
  // Po wyborze konkretnego wylotu blokujemy zmianę transportu/miasta/board
  const lockedOptions = Boolean(selectedDeparture);

  const isFav = !!offer?.is_favorite;

  return (
    <>
      {/* Header */}
      <section className="container" style={{ paddingTop: 16, paddingBottom: 8 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:24, flexWrap:'wrap' }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <h1 className="offer-title-lg" style={{ margin: 0 }}>{offer.title}</h1>
            <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div aria-label={`Hotel ${ratingValue} na 5`} style={{ display: 'flex', gap: 2 }}>
                  {Array.from({ length: starCount }).map((_, i) => <span key={i}>⭐</span>)}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ background: '#0159c9', color: '#fff', fontWeight: 700, padding: '6px 10px', borderRadius: 6, fontSize: 16, minWidth: 54, textAlign: 'center' }}>
                  {reviewsCount ? reviewsScore10.toFixed(1) : '—'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
                  <span style={{ fontWeight: 600 }}>{reviewLabel(reviewsScore10)}</span>
                  <span className="muted" style={{ fontSize: 12 }}>{reviewsCount} opinii</span>
                </div>
              </div>
            </div>
          </div>
          {auth.isAuthenticated && (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:4 }}>
              <button
                type="button"
                className={isFav ? 'button' : 'button ghost'}
                disabled={favLoading}
                onClick={async ()=>{
                  setFavError('');
                  setFavLoading(true);
                  try {
                    if (isFav) {
                      await unfavoriteOffer(id);
                    } else {
                      await favoriteOffer(id);
                    }
                    const updated = await getOffer(id);
                    setOffer(updated);
                  } catch (e) {
                    const msg = e?.response?.data?.message || e.message || 'Błąd zmiany ulubionych';
                    setFavError(msg);
                  } finally {
                    setFavLoading(false);
                  }
                }}
                style={{ display:'flex', alignItems:'center', gap:8 }}
              >{isFav ? 'Usuń z ulubionych' : 'Polub ofertę'} {isFav ? '❤️' : '🤍'}</button>
              {favError && <div style={{ color:'crimson', fontSize:12 }}>{favError}</div>}
            </div>
          )}
        </div>
        <p className="muted" style={{ margin: "6px 0 0" }}>{offer.location}</p>
      </section>

      {/* Galeria */}
      <section id="photos" className="offer-anchor bleed">
        <div className="gallery-full">
          <button className="gallery-btn left" onClick={() => scrollByStep(-1)}>‹</button>
          <div className="gallery-track" ref={trackRef}>
            {gallery.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`${offer.title} ${i + 1}`}
                className="gallery-img"
                style={{ cursor: 'zoom-in' }}
                onClick={() => { setLightboxIndex(i); setLightboxOpen(true); }}
              />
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
                    {/* Wyżywienie z oferty, a jeśli brak – z aktualnego wyboru po prawej */}
                    <span className="amenity">
                      Wyżywienie: {" "}
                      <strong>{(() => {
                        // Preferuj aktualny wybór z panelu (board), a jeśli pusty – z oferty
                        const code = (board || offer.board || "").toString();
                        switch (code) {
                          case "BB": return "Śniadania (BB)";
                          case "HB": return "HB";
                          case "FB": return "FB";
                          case "AI": return "All inclusive";
                          case "UAI": return "Ultra All inclusive";
                          default: return "—";
                        }
                      })()}</strong>
                    </span>
                    {/* Długość pobytu na podstawie wybranych dat */}
                    <span className="amenity">
                      Długość pobytu: {" "}
                      <strong>{(() => {
                        const n = Number(nights) || 0;
                        if (n <= 0) return "—";
                        const lastTwo = n % 100;
                        const last = n % 10;
                        const word = (lastTwo >= 12 && lastTwo <= 14)
                          ? "nocy"
                          : (last === 1 ? "noc" : (last >= 2 && last <= 4 ? "noce" : "nocy"));
                        return `${n} ${word}`;
                      })()}</strong>
                    </span>
                    {/* Dojazd – z aktualnego wyboru po prawej (jeśli oferta nie narzuca) */}
                    <span className="amenity">
                      Dojazd: {" "}
                      <strong>{transport || "—"}</strong>
                    </span>
                  </div>

                  <div className="offer-description">
                    {(offer.description || "").split("\n").map((line, i) =>
                      line.trim() ? <p key={i}>{line}</p> : <br key={i} />
                    )}
                  </div>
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
                          "balcony", "seaView", "tv", "safe", "hairdryer",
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
                  const reviews = reviewsList || [];
                  const hasAny = reviews.length > 0;
                  const avg = hasAny
                    ? Math.round((reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length) * 10) / 10
                    : 0;

                  return (
                    <>
                      {hasAny ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12, flexWrap: 'wrap' }}>
                          <div style={{ background: '#0159c9', color: '#fff', fontWeight: 700, padding: '6px 10px', borderRadius: 6, fontSize: 18, minWidth: 54, textAlign: 'center' }}>
                            {reviewsScore10.toFixed(1)}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                            <span style={{ fontWeight: 600 }}>{reviewLabel(reviewsScore10)}</span>
                            <span className="muted" style={{ fontSize: 12 }}>{reviewsCount} opinii</span>
                          </div>
                        </div>
                      ) : (
                        <p className="muted" style={{ margin: 0 }}>Brak opinii dla tej oferty.</p>
                      )}

                      {hasAny && (
                        <ul
                          className="review-list"
                          style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}
                        >
                          {reviews.map((r) => (
                            <li
                              key={r.id}
                              className="review-item"
                              style={{ border: "1px solid var(--border)", background: "var(--surface)", borderRadius: 12, padding: 12 }}
                            >
                              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                                <div
                                  className="avatar"
                                  aria-hidden
                                  style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--elev)", display: "grid", placeItems: "center", fontWeight: 700 }}
                                >
                                  {(r.author_name || "?")?.[0]?.toUpperCase() || "?"}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                                    <strong>{r.author_name || "Gość"}</strong>
                                    <span className="muted" style={{ fontSize: 12 }}>
                                      {new Date(r.created_at).toLocaleDateString("pl-PL")}
                                    </span>
                                    <span style={{ marginLeft: "auto", fontWeight:600 }} aria-label={`Ocena ${r.rating} na 10`}>
                                      {Number(r.rating).toFixed(1)} /10
                                    </span>
                                  </div>
                                  <p style={{ margin: "6px 0 0" }}>{r.text}</p>
                                </div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* Dodanie opinii – tylko dla zalogowanych */}
                      <div style={{ marginTop: 12 }}>
                        {auth?.isAuthenticated ? (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              if (!newText.trim()) return;
                              setAdding(true);
                              setAddError("");
                              try {
                                const clamp = (n) => Math.min(10, Math.max(0, Number(n) || 0));
                                await addOfferReview(id, { rating: clamp(newRating), text: newText.trim() });
                                const fresh = await getOfferReviews(id);
                                setReviewsList(Array.isArray(fresh) ? fresh : []);
                                try {
                                  const updated = await getOffer(id);
                                  setOffer(updated);
                                } catch {}
                                setNewText("");
                                setNewRating(10);
                              } catch (err) {
                                const msg = err?.response?.data?.message || err?.message || "Nie udało się dodać opinii";
                                setAddError(msg);
                              }
                              setAdding(false);
                            }}
                            style={{ display: "grid", gap: 8 }}
                          >
                            {addError && (
                              <div style={{ color: 'crimson', fontWeight: 600 }}>{addError}</div>
                            )}
                            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                              <label>Ocena:</label>
                              <select
                                value={newRating}
                                onChange={(e) => setNewRating(Number(e.target.value))}
                                className="select"
                                style={{ width: 120 }}
                              >
                                {[10,9,8,7,6,5,4,3,2,1,0].map((v) => (
                                  <option key={v} value={v}>{v}</option>
                                ))}
                              </select>
                            </div>
                            <textarea
                              className="input"
                              rows={3}
                              placeholder="Twoja opinia"
                              value={newText}
                              onChange={(e) => setNewText(e.target.value)}
                            />
                            <button className="button" disabled={adding || !newText.trim()}>
                              {adding ? "Wysyłanie…" : "Dodaj opinię"}
                            </button>
                          </form>
                        ) : (
                          <p className="muted" style={{ marginTop: 8 }}>
                            Zaloguj się, aby dodać opinię. <a href="/login">Przejdź do logowania</a>
                          </p>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </article>

        {/* PRAWA kolumna – sticky rezerwacja */}
        <aside className="booking-right">
          <div className="booking-card booking-modern">
            <div className="card-body" style={{ display: "grid", gap: 10 }}>
              {/* Dorośli */}
              <div className="field">
                <div className="label">Dorośli</div>
                <div className="control">
                  <span className="icon" aria-hidden>👤</span>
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
                </div>
              </div>

              {/* Termin jako jedno pole + wybór z listy terminów w okienku */}
              <div className="field">
                <div className="label">Termin</div>
                <button
                  type="button"
                  className="display"
                  onClick={() => setShowDepartureModal(true)}
                  aria-expanded={showDepartureModal}
                >
                  <span className="icon" aria-hidden>📅</span>
                  {dateFrom && dateTo
                    ? `${formatDate(dateFrom)} - ${formatDate(dateTo)}${nights ? ` / ${nights} nocy` : ""}`
                    : "Wybierz daty"}
                </button>
              </div>

              {/* Transport (często stały) */}
              <div className="field">
                <div className="label">Transport</div>
                <div className={lockedOptions ? "control is-locked tooltip-wrap" : "control"} data-tip={lockedOptions ? "Zablokowane po wyborze terminu" : undefined}>
                  <span className="icon" aria-hidden>✈️</span>
                  <select
                    className="select"
                    value={transport}
                    onChange={(e) => setTransport(e.target.value)}
                    disabled={lockedOptions}
                    aria-disabled={lockedOptions}
                  >
                    <option>Samolot</option>
                    <option>Autokar</option>
                    <option>Własny dojazd</option>
                  </select>
                </div>
              </div>

              {/* Wylot */}
              <div className="field">
                <div className="label">Wylot z</div>
                <div className={lockedOptions ? "control is-locked tooltip-wrap" : "control"} data-tip={lockedOptions ? "Zablokowane po wyborze terminu" : undefined}>
                  <span className="icon" aria-hidden>📍</span>
                  <select
                    className="select"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    disabled={lockedOptions}
                    aria-disabled={lockedOptions}
                  >
                    <option>Warszawa</option>
                    <option>Kraków</option>
                    <option>Gdańsk</option>
                    <option>Wrocław</option>
                    <option>Poznań</option>
                  </select>
                </div>
              </div>

              {/* Wyżywienie (z wybranego terminu jeśli zablokowane) */}
              <div className="field">
                <div className="label">Wyżywienie</div>
                <div className={lockedOptions ? "control is-locked tooltip-wrap" : "control"} data-tip={lockedOptions ? "Zablokowane po wyborze terminu" : undefined}>
                  <span className="icon" aria-hidden>🍽️</span>
                  <select
                    className="select"
                    value={board}
                    onChange={(e) => setBoard(e.target.value)}
                    disabled={lockedOptions}
                    aria-disabled={lockedOptions}
                  >
                    <option value="BB">Śniadania (BB)</option>
                    <option value="HB">Śniadania i obiadokolacje (HB)</option>
                    <option value="AI">All Inclusive (AI)</option>
                    <option value="FB">Full Board (FB)</option>
                    <option value="UAI">Ultra All Inclusive (UAI)</option>
                  </select>
                </div>
              </div>

              {/* Cena (razem za wybraną liczbę osób) + CTA */}
              <div className="booking-price booking-price-large">
                {total.toLocaleString("pl-PL")} zł
                <div className="muted" style={{ fontSize: 12 }}>
                  {(() => {
                    const n = Math.max(1, guests);
                    const osoba = n === 1 ? "osobę" : (n >= 2 && n <= 4 ? "osoby" : "osób");
                    return `za ${n} ${osoba}${nights > 0 ? `, ${nights} nocy` : ""}`;
                  })()}
                </div>
              </div>
              <button
                className="button cta"
                style={{ width: "100%" }}
                onClick={() => {
                  const payload = {
                    offer_id: Number(id),
                    title: offer.title,
                    image: offer.image || (Array.isArray(offer.images) && offer.images[0]) || "",
                    location: offer.location,
                    rating: offer.hotel_rating || offer.rating || 0,
                    guests,
                    dateFrom,
                    dateTo,
                    city,
                    transport,
                    board,
                    departureId: selectedDeparture?.id || null,
                    pricePerPerson: basePerPerson,
                    total,
                    currency: offer.currency || 'PLN',
                  };
                  setSelectedOffer(payload);
                  if (!auth?.isAuthenticated) {
                    nav('/login', { state: { redirectTo: '/checkout' } });
                    return;
                  }
                  nav('/checkout');
                }}
              >
                Kup Teraz
              </button>

              {/* Podsumowanie */}
              <details
                className="booking-summary"
                open={showSummary}
                onToggle={(e) => setShowSummary(e.currentTarget.open)}
              >
                <summary>Podsumowanie ceny</summary>
                <div className="summary-box">
                  <div className="summary-row">
                    <span>Cena za 1 osobę</span>
                    <span>{basePerPerson.toLocaleString("pl-PL")} zł</span>
                  </div>
                  <div className="summary-row">
                    <span>Liczba osób</span>
                    <span>{guests}</span>
                  </div>
                  {Array.from({ length: guests }).map((_, i) => (
                    <div className="summary-row child" key={i}>
                      <span>{`Dorosły ${i + 1}`}</span>
                      <span>{basePerPerson.toLocaleString("pl-PL")} zł</span>
                    </div>
                  ))}
                  <div className="summary-row">
                    <span>Razem</span>
                    <span><strong>{total.toLocaleString("pl-PL")} zł</strong></span>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </aside>
      </div>
      {/* Modal wyboru terminów */}
      <DeparturesModal
        open={showDepartureModal}
        onClose={() => setShowDepartureModal(false)}
        departures={departures}
        loading={departuresLoading}
        onSelect={(d) => {
          setSelectedDeparture(d);
          // Zakres dat
          const norm = (s) => (typeof s === 'string' ? s.slice(0, 10) : '');
          setDateFrom(norm(d.departure_date));
          setDateTo(norm(d.return_date));
          // Ustaw transport i miasto wylotu
          if (d.transport) setTransport(d.transport);
          if (d.origin_city) setCity(d.origin_city);
          setShowDepartureModal(false);
        }}
      />

      {lightboxOpen && gallery.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
          }}
        >
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setLightboxOpen(false); }}
            style={{
              position: 'absolute',
              top: 20,
              right: 24,
              background: 'transparent',
              border: 'none',
              color: '#fff',
              fontSize: 32,
              cursor: 'pointer',
            }}
          >
            ×
          </button>
          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((i) => (i - 1 + gallery.length) % gallery.length);
                }}
                style={{
                  position: 'absolute',
                  left: 20,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'rgba(0,0,0,0.6)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '999px',
                  width: 44,
                  height: 44,
                  fontSize: 28,
                  cursor: 'pointer',
                }}
              >
                ‹
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((i) => (i + 1) % gallery.length);
                }}
                style={{
                  position: 'absolute',
                  right: 20,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'rgba(0,0,0,0.6)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '999px',
                  width: 44,
                  height: 44,
                  fontSize: 28,
                  cursor: 'pointer',
                }}
              >
                ›
              </button>
            </>
          )}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, maxWidth: '92vw' }}
          >
            <img
              src={gallery[lightboxIndex]}
              alt={offer.title}
              style={{
                maxWidth: '90vw',
                maxHeight: '80vh',
                objectFit: 'contain',
                boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
                borderRadius: 8,
              }}
            />
            {gallery.length > 1 && (
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  marginTop: 4,
                  overflowX: 'auto',
                  padding: '4px 6px',
                  maxWidth: '90vw',
                }}
              >
                {gallery.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    style={{
                      border: idx === lightboxIndex ? '2px solid #fff' : '2px solid transparent',
                      padding: 0,
                      borderRadius: 6,
                      background: 'transparent',
                      cursor: 'pointer',
                      flex: '0 0 auto',
                    }}
                  >
                    <img
                      src={src}
                      alt={`${offer.title} miniatura ${idx + 1}`}
                      style={{
                        width: 80,
                        height: 60,
                        objectFit: 'cover',
                        borderRadius: 4,
                        display: 'block',
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

// Prosta nakładka modalna do wyboru terminu/wylotu
function DeparturesModal({ open, onClose, departures = [], loading, onSelect }) {
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" className="modal-backdrop" style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'grid', placeItems: 'center', zIndex: 1000
    }}>
      <div className="modal-card" style={{ background: 'var(--surface)', color: 'var(--text)', borderRadius: 12, width: 'min(720px, 96vw)', maxHeight: '80vh', overflow: 'auto', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
        <div style={{ padding: 16, borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Wybierz termin i wylot</h3>
          <button onClick={onClose} className="button" style={{ marginLeft: 'auto' }}>Zamknij</button>
        </div>
        <div style={{ padding: 12 }}>
          {loading ? (
            <p className="muted">Ładowanie terminów…</p>
          ) : departures.length === 0 ? (
            <p className="muted">Brak dostępnych terminów dla tej oferty.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
              {departures.map((d) => (
                <li key={d.id} style={{ border: '1px solid var(--border)', borderRadius: 10, background: 'var(--elev)', padding: 12, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ fontWeight: 700 }}>
                      {formatDate(d.departure_date)}{d.return_date ? ` – ${formatDate(d.return_date)}` : ''}
                    </div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                      {(() => {
                        const from = d.departure_date;
                        const to = d.return_date;
                        let nightsText = '';
                        if (from && to) {
                          const n = (() => {
                            try {
                              const a = new Date(from);
                              const b = new Date(to);
                              const diff = b - a;
                              return diff > 0 ? Math.round(diff / (1000 * 60 * 60 * 24)) : 0;
                            } catch {
                              return 0;
                            }
                          })();
                          if (n > 0) {
                            const lastTwo = n % 100;
                            const last = n % 10;
                            const word = (lastTwo >= 12 && lastTwo <= 14)
                              ? 'nocy'
                              : (last === 1 ? 'noc' : (last >= 2 && last <= 4 ? 'noce' : 'nocy'));
                            nightsText = `${n} ${word}`;
                          }
                        }
                        const total = Number(d.seats_total ?? 0);
                        const sold = Number(d.seats_sold ?? 0);
                        const left = total > 0 ? Math.max(0, total - sold) : null;
                        const seatsText = left != null ? `Liczba dostępnych miejsc: ${left}` : '';
                        const base = `Wylot: ${d.origin_city} · ${d.transport} · ${boardLabel(d.board)}`;
                        const nightsPart = nightsText ? ` · ${nightsText}` : '';
                        const seatsPart = seatsText ? ` (${seatsText})` : '';
                        return `${base}${nightsPart}${seatsPart}`;
                      })()}
                    </div>
                  </div>
                  <div style={{ minWidth: 120, textAlign: 'right', fontWeight: 700 }}>
                    {Number(d.price).toLocaleString('pl-PL')} zł
                    <div className="muted" style={{ fontSize: 11 }}>za 1 osobę</div>
                  </div>
                  <button className="button" onClick={() => onSelect?.(d)}>
                    Wybierz
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
