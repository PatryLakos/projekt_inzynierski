import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import SearchForm from "../features/search/SearchForm";
import OfferCard from "../components/OfferCard";
import Reviews from "../components/Reviews";
import { searchOffers } from "../api/offers";
import DestinationGrid from "../components/DestinationGrid";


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
      {}
      <div className="hero-full">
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

      {}
      <section className="section section-narrow">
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

      {}
    
  <DestinationGrid
  title="Europa"
  items={[
    { name: "Barcelona", image: "https://images.unsplash.com/photo-1583422409516-2895a77efded?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2670" },
    { name: "Mykonos", image: "https://images.unsplash.com/photo-1711252133985-f8bd5a56c5f4?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2670" },
    { name: "Milan", image: "https://images.unsplash.com/photo-1620475655006-0f0c6a10a221?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2274" },
    { name: "Paryż", image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80" },
    { name: "Lisbona", image: "https://images.unsplash.com/photo-1585208798174-6cedd86e019a?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2673" },
    { name: "Dubrovnik", image: "https://images.unsplash.com/photo-1626699748984-47d6942751ca?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2671" },
  ]}
/>

<DestinationGrid
  title="Wyspy"
  items={[
    { name: "Majorka", image: "https://images.unsplash.com/photo-1517670660212-61ed0b4fe8f9?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2653" },
    { name: "Teneryfa", image: "https://images.unsplash.com/photo-1691397553539-c7c573138747?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=3098" },
    { name: "Santorini", image: "https://plus.unsplash.com/premium_photo-1661964149725-fbf14eabd38c?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2670" },
    { name: "Bali", image: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2670" },
    { name: "Cypr", image: "https://plus.unsplash.com/premium_photo-1697730140845-f0de8c5919d0?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2674://images.unsplash.com/photo-https://images.unsplash.com/photo-1754647211202-d8b251e2eab9?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2675-6ca1c6d4d01b?auto=format&fit=crop&w=800&q=80" },
    { name: "Malediwy", image: "https://plus.unsplash.com/premium_photo-1666286163385-abe05f0326c4?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2275" },
  ]}
/>

{}
<div className="section-narrow">
  <Reviews />
</div>


    </>
  );
  
}

