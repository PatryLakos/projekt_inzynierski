import { useRef, useState } from "react";
import { Link } from "react-router-dom";

const data = [
  {
    id:"r1",
    name:"Artur",
    age:46,
    avatar:"A",
    short:'"Zawsze dostaję więcej niż oczekiwałem"',
    full:'"Zawsze dostaję więcej niż oczekiwałem. Obsługa szybka, jasna komunikacja i świetne ceny. Polecam!"'
  },
  {
    id:"r2",
    name:"Miłosz",
    age:32,
    avatar:"M",
    short:'"Mega biuro podróży. Super obsługa. Wysłali nas na najlepsze wakacje w życiu"',
    full:'"Mega biuro podróży. Super obsługa. Wysłali nas na najlepsze wakacje w życiu. Wszystko dopięte na ostatni guzik."'
  },
  {
    id:"r3",
    name:"Kacper",
    age:35,
    avatar:"K",
    short:'"Miła i fachowa obsługa, dużo informacji które pomogły w wyborze oferty"',
    full:'"Miła i fachowa obsługa, dużo informacji które pomogły w wyborze oferty. Wszystkie szczegóły podane z wyprzedzeniem. Zero stresu, polecam."'
  },
  {
    id:"r4",
    name:"Ewa",
    age:29,
    avatar:"E",
    short:'"Świetne propozycje i szybki kontakt"',
    full:'"Świetne propozycje i szybki kontakt. Doradca idealnie dopasował hotel do naszych potrzeb. Wracamy za rok!"'
  }
];

export default function Reviews() {
  const trackRef = useRef(null);
  const [expanded, setExpanded] = useState({});

  const scrollByStep = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.round(el.clientWidth * 0.9) * dir;
    el.scrollBy({ left: step, behavior: "smooth" });
  };

  return (
    <section className="container reviews">
      <div className="reviews-header">
        <h2>Opinie</h2>
        <div className="spacer">
          <Link to="/#add-review" className="button" style={{ background:"var(--navbar-fg)", color:"var(--navbar-bg)" }}>
            Dodaj opinię
          </Link>
        </div>
      </div>

      <div className="carousel">
        <button className="carousel-btn left" onClick={() => scrollByStep(-1)}>‹</button>
        <div className="review-track" ref={trackRef}>
          {data.map(r => {
            const isOpen = expanded[r.id];
            const text = isOpen ? r.full : r.short;
            return (
              <div key={r.id} className="review-item">
                <div className="review-card">
                  <div className="review-bubble">{text}</div>
                  <div className="review-meta">
                    <div className="review-avatar">{r.avatar}</div>
                    <div>
                      <div className="review-name">{r.name}</div>
                      <div className="review-age">{r.age}</div>
                    </div>
                    <div style={{ marginLeft:"auto" }}>
                      <button className="button ghost" onClick={() => setExpanded(e => ({...e, [r.id]: !isOpen}))}>
                        {isOpen ? "Zwiń" : "Czytaj więcej"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <button className="carousel-btn right" onClick={() => scrollByStep(1)}>›</button>
      </div>
    </section>
  );
}
