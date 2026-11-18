import { Link } from "react-router-dom";
import SearchForm from "../features/search/SearchForm";
import DestinationGrid from "../components/DestinationGrid";
import PopularOffersCarousel from "../components/PopularOffersCarousel";
import { IconShield, IconTag, IconHeadset, IconSparkles, IconArrowRight } from "../components/Icons";

const FEATURES = [
  { icon: <IconTag />, title: "Przejrzyste ceny", text: "Cena za osobę widoczna od razu, bez ukrytych opłat na końcu." },
  { icon: <IconShield />, title: "Bezpieczna rezerwacja", text: "Płatność i dane chronione, a status rezerwacji zawsze pod ręką." },
  { icon: <IconSparkles />, title: "Sprawdzone hotele", text: "Opinie prawdziwych podróżnych pomagają wybrać najlepiej." },
  { icon: <IconHeadset />, title: "Wsparcie 7 dni w tygodniu", text: "Masz pytanie? Napisz do nas bezpośrednio z panelu pomocy." },
];

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <div className="hero-full">
        <div className="hero-bg" style={{ backgroundImage: "url('/img/tlotlotlo.jpg')" }}>
          <div className="hero-overlay" />
          <div className="container hero-head">
            <span className="hero-badge"><span className="dot" /> Sezon 2026 – nowe terminy dostępne</span>
            <h1>Znajdź idealne wakacje</h1>
            <p className="lead">Hotele, wycieczki i pakiety all inclusive w najpiękniejszych miejscach świata – w jednym miejscu.</p>
          </div>
          <div className="container hero-search">
            <div className="search-panel">
              <SearchForm />
            </div>
          </div>
          <div className="container hero-stats">
            <span><strong>500+</strong>hoteli</span>
            <span><strong>40</strong>kierunków</span>
            <span><strong>4,8/5</strong>średnia ocen</span>
          </div>
        </div>
      </div>

      {/* POPULARNE OFERTY */}
      <section className="section section-narrow" style={{ marginTop: 24 }}>
        <PopularOffersCarousel />
      </section>

      {/* DLACZEGO MY */}
      <section className="section section-narrow">
        <div className="features-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="feature">
              <div className="feature-ico">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <DestinationGrid
        eyebrow="Kierunki"
        title="Odkryj Europę"
        subtitle="Miasta pełne historii, smaków i słońca."
        items={[
          { name: "Barcelona", image: "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&q=80&w=1600" },
          { name: "Mykonos", image: "https://images.unsplash.com/photo-1711252133985-f8bd5a56c5f4?auto=format&fit=crop&q=80&w=1200" },
          { name: "Milan", image: "https://images.unsplash.com/photo-1620475655006-0f0c6a10a221?auto=format&fit=crop&q=80&w=1200" },
          { name: "Paryż", image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1600&q=80" },
          { name: "Lisbona", image: "https://images.unsplash.com/photo-1585208798174-6cedd86e019a?auto=format&fit=crop&q=80&w=1200" },
          { name: "Dubrovnik", image: "https://images.unsplash.com/photo-1626699748984-47d6942751ca?auto=format&fit=crop&q=80&w=1200" },
        ]}
      />

      <DestinationGrid
        eyebrow="Rajskie wyspy"
        title="Wyspy na każdą porę roku"
        subtitle="Turkusowa woda, białe plaże i zachody słońca."
        items={[
          { name: "Majorka", image: "https://images.unsplash.com/photo-1517670660212-61ed0b4fe8f9?auto=format&fit=crop&q=80&w=1600" },
          { name: "Teneryfa", image: "https://images.unsplash.com/photo-1691397553539-c7c573138747?auto=format&fit=crop&q=80&w=1200" },
          { name: "Santorini", image: "https://plus.unsplash.com/premium_photo-1661964149725-fbf14eabd38c?auto=format&fit=crop&q=80&w=1200" },
          { name: "Bali", image: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&q=80&w=1600" },
          { name: "Cypr", image: "https://plus.unsplash.com/premium_photo-1697730140845-f0de8c5919d0?auto=format&fit=crop&q=80&w=1200" },
          { name: "Malediwy", image: "https://plus.unsplash.com/premium_photo-1666286163385-abe05f0326c4?auto=format&fit=crop&q=80&w=1200" },
        ]}
      />

      {/* CTA */}
      <section className="section section-narrow">
        <div className="cta-banner">
          <div style={{ position: "relative", zIndex: 1 }}>
            <h2>Nie wiesz, dokąd lecieć?</h2>
            <p>Przeglądaj wszystkie oferty, filtruj po cenie, wyżywieniu i standardzie hotelu – i znajdź coś dla siebie.</p>
          </div>
          <Link to="/search" className="button lg">
            Zobacz wszystkie oferty <IconArrowRight width={18} height={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
