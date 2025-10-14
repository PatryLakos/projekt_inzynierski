import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import SearchForm from "../features/search/SearchForm";
import OfferCard from "../components/OfferCard";
import { searchOffers } from "../api/offers";
import Reviews from "../components/Reviews";

export default function HomePage() {
  const [samples, setSamples] = useState(null);
  const trackRef = useRef(null);

  useEffect(() => {
    searchOffers({ q: "" }).then((l) => setSamples(l.slice(0, 12)));
  }, []);

  const scrollByStep = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.round(el.clientWidth * 0.9) * dir;
    el.scrollBy({ left: step, behavior: "smooth" });
  };

  return (
    <>
      <div className="container">
        <div className="hero-shell">
          <div className="hero-bg" style={{ backgroundImage: "url('/img/tlotlotlo.jpg')" }}>
            <div className="hero-overlay" />
            <div className="container hero-head">
              <h1>Znajdź idealne wakacje</h1>
              <p className="lead">Wyszukaj hotele, wycieczki i pakiety.</p>
            </div>
            <div className="container" style={{ position: "relative", marginTop: 24 }}>
              <div className="card search-panel">
                <div className="card-body">
                  <SearchForm />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="container section section-gap-lg">
        <div className="section-header">
          <h2 className="section-title">Popularne oferty</h2>
          <span className="section-subtitle">{samples?.length ?? 0} propozycje</span>
          <div className="section-cta">
            <Link
              to="/search"
              className="button"
              style={{ background: "var(--navbar-fg)", color: "var(--navbar-bg)" }}
            >
              Zobacz wszystkie
            </Link>
          </div>
        </div>

        <div className="carousel">
          <button className="carousel-btn left" onClick={() => scrollByStep(-1)}>‹</button>
          <div className="carousel-track" ref={trackRef}>
            {samples?.map((of) => (
              <div key={of.id} className="carousel-item">
                <OfferCard offer={of} className="offer-card-lg" />
              </div>
            ))}
          </div>
          <button className="carousel-btn right" onClick={() => scrollByStep(1)}>›</button>
        </div>
      </section>

      <Reviews />
    </>
  );
}
