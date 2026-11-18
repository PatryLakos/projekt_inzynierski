import { useEffect, useRef, useState } from 'react';
import { getPopularOffers } from '../api/offers';
import { Link } from 'react-router-dom';
import OfferCard from './OfferCard';
import { IconArrowRight } from './Icons';

export default function PopularOffersCarousel() {
  const [offers, setOffers] = useState(null);
  const trackRef = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  useEffect(() => {
    getPopularOffers()
      .then(setOffers)
      .catch((e) => {
        console.error('popular offers error', e);
        setOffers([]);
      });
  }, []);

  const recalc = () => {
    const el = trackRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 0);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  };

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    recalc();
    const handle = () => recalc();
    el.addEventListener('scroll', handle);
    window.addEventListener('resize', handle);
    return () => {
      el.removeEventListener('scroll', handle);
      window.removeEventListener('resize', handle);
    };
  }, [offers]);

  const scrollByCards = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector('.carousel-item');
    const w = card ? card.getBoundingClientRect().width + 16 : 300;
    el.scrollBy({ left: dir * w * 2, behavior: 'smooth' });
  };

  return (
    <div className="carousel-shell popular-carousel">
      <div className="carousel-header">
        <div>
          <span className="eyebrow">Najczęściej wybierane</span>
          <h2 className="section-title">Popularne oferty</h2>
        </div>
        <Link to="/search" className="button ghost section-cta">
          Zobacz wszystkie <IconArrowRight width={16} height={16} />
        </Link>
      </div>
      <div className="carousel-track" ref={trackRef}>
        {offers === null && (
          <>
            <div className="skeleton-card" style={{ flex: '0 0 300px' }} />
            <div className="skeleton-card" style={{ flex: '0 0 300px' }} />
            <div className="skeleton-card" style={{ flex: '0 0 300px' }} />
          </>
        )}
        {offers && offers.length > 0 && offers.map(of => (
          <div key={of.id} className="carousel-item">
            <OfferCard offer={of} className="offer-card-carousel" />
          </div>
        ))}
        {offers && offers.length === 0 && (
          <div className="empty-state" style={{ flex: 1 }}>
            Brak popularnych ofert (jeszcze brak opinii).
          </div>
        )}
      </div>
      {offers && offers.length > 0 && canLeft && (
        <button type="button" className="carousel-btn left" aria-label="Poprzednie" onClick={() => scrollByCards(-1)}>‹</button>
      )}
      {offers && offers.length > 0 && canRight && (
        <button type="button" className="carousel-btn right" aria-label="Następne" onClick={() => scrollByCards(1)}>›</button>
      )}
    </div>
  );
}
