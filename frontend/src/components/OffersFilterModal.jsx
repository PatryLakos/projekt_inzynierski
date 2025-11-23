import { useEffect, useState } from 'react';

export default function OffersFilterModal({ open, onClose, onApply, initial, availableAmenities = [] }) {
  // basic
  const [priceMin, setPriceMin] = useState(initial.priceMin || '');
  const [priceMax, setPriceMax] = useState(initial.priceMax || '');
  const [ratingMin, setRatingMin] = useState(initial.ratingMin || '');
  const [reviewsMin, setReviewsMin] = useState(initial.reviewsMin || '');
  const [starsMin, setStarsMin] = useState(initial.starsMin || 0);
  const [board, setBoard] = useState(initial.board || '');
  const [transport, setTransport] = useState(initial.transport || '');
  const [originCity, setOriginCity] = useState(initial.originCity || '');
  const [departureFrom, setDepartureFrom] = useState(initial.departureFrom || '');
  const [departureTo, setDepartureTo] = useState(initial.departureTo || '');
  const [amenities, setAmenities] = useState(initial.amenities || []);

  const toggleAmenity = (a) => {
    setAmenities(prev => prev.includes(a) ? prev.filter(x=>x!==a) : [...prev, a]);
  };
  const boards = [
    { value: 'BB', label: 'Śniadania (BB)' },
    { value: 'HB', label: 'Śniadanie i obiadokolacja (HB)' },
    { value: 'FB', label: 'Pełne wyżywienie (FB)' },
    { value: 'AI', label: 'All Inclusive (AI)' },
    { value: 'UAI', label: 'Ultra All Inclusive (UAI)' },
  ];
  const transports = ['Samolot','Autokar','Dojazd wlasny'];
  const ratingOptions = Array.from({ length: 21 }, (_, i) => (10 - i * 0.5).toFixed(1));

  useEffect(() => {
    if (open) {
      // sync with initial when opened
      setPriceMin(initial.priceMin || '');
      setPriceMax(initial.priceMax || '');
      setRatingMin(initial.ratingMin || '');
      setReviewsMin(initial.reviewsMin || '');
      setStarsMin(initial.starsMin || 0);
      setBoard(initial.board || '');
      setTransport(initial.transport || '');
      setOriginCity(initial.originCity || '');
      setDepartureFrom(initial.departureFrom || '');
      setDepartureTo(initial.departureTo || '');
      setAmenities(initial.amenities || []);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open, initial]);

  if (!open) return null;

  const apply = () => {
    onApply({
      priceMin: priceMin ? Number(priceMin) : null,
      priceMax: priceMax ? Number(priceMax) : null,
      ratingMin: ratingMin ? Number(ratingMin) : null,
      reviewsMin: reviewsMin ? Number(reviewsMin) : null,
      starsMin: starsMin ? Number(starsMin) : null,
      board: board || null,
      transport: transport || null,
      originCity: originCity || null,
      departureFrom: departureFrom || null,
      departureTo: departureTo || null,
      amenities: amenities.length ? amenities : null,
    });
    onClose();
  };

  const reset = () => {
    setPriceMin(''); setPriceMax(''); setRatingMin(''); setReviewsMin(''); setStarsMin(0); setBoard(''); setTransport(''); setOriginCity(''); setDepartureFrom(''); setDepartureTo(''); setAmenities([]);
  };

  return (
    <div className="modal-overlay" onMouseDown={(e)=>{ if(e.target === e.currentTarget) onClose(); }}>
      <div className="modal-shell" role="dialog" aria-modal="true" aria-label="Filtry ofert">
        <div className="modal-header">
          <h3 className="modal-title">Filtry</h3>
          <button type="button" className="modal-close" aria-label="Zamknij" onClick={onClose}>×</button>
        </div>
        <div className="modal-body filters-body">
          <div className="filter-section">
            <h4 className="filter-section-title">Cena</h4>
            <div className="filters-grid">
              <div className="filter-field">
                <label htmlFor="f-price-min">Min</label>
                <input id="f-price-min" className="input" type="number" min={0} value={priceMin} onChange={(e)=>setPriceMin(e.target.value)} />
              </div>
              <div className="filter-field">
                <label htmlFor="f-price-max">Max</label>
                <input id="f-price-max" className="input" type="number" min={0} value={priceMax} onChange={(e)=>setPriceMax(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="filter-section">
            <h4 className="filter-section-title">Oceny & Opinie</h4>
            <div className="filters-grid">
              <div className="filter-field">
                <label htmlFor="f-rating-min">Min ocena (0-10)</label>
                <select id="f-rating-min" className="select" value={ratingMin} onChange={(e)=>setRatingMin(e.target.value)}>
                  <option value="">Dowolna</option>
                  {ratingOptions.map(v => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>
              <div className="filter-field">
                <label htmlFor="f-reviews-min">Min opinii</label>
                <input id="f-reviews-min" className="input" type="number" min={0} value={reviewsMin} onChange={(e)=>setReviewsMin(e.target.value)} />
              </div>
              <div className="filter-field">
                <label>Min gwiazdek hotelu</label>
                <div className="stars-select">
                  {Array.from({ length: 5 }).map((_, i) => {
                    const val = i + 1;
                    return (
                      <button
                        type="button"
                        key={val}
                        className={val <= starsMin ? 'star active' : 'star'}
                        onClick={()=> setStarsMin(val === starsMin ? 0 : val)}
                        aria-label={`Co najmniej ${val} gwiazdek`}
                      >⭐</button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="filter-section">
            <h4 className="filter-section-title">Wyżywienie</h4>
            <div className="chips-row">
              {boards.map(b => (
                <button
                  type="button"
                  key={b.value}
                  className={b.value === board ? 'chip active' : 'chip'}
                  onClick={()=> setBoard(b.value===board ? '' : b.value)}
                >{b.label}</button>
              ))}
            </div>
          </div>

            <div className="filter-section">
              <h4 className="filter-section-title">Transport</h4>
              <div className="chips-row">
                {transports.map(t => (
                  <button type="button" key={t} className={t === transport ? 'chip active' : 'chip'} onClick={()=> setTransport(t===transport ? '' : t)}>{t}</button>
                ))}
              </div>
            </div>

          <div className="filter-section">
            <h4 className="filter-section-title">Data</h4>
            <div className="filters-grid">
              <div className="filter-field">
                <label htmlFor="f-date-from">Od (wyjazd)</label>
                <input id="f-date-from" type="date" className="input" value={departureFrom} onChange={e=> setDepartureFrom(e.target.value)} />
              </div>
              <div className="filter-field">
                <label htmlFor="f-date-to">Do (powrót)</label>
                <input id="f-date-to" type="date" className="input" value={departureTo} onChange={e=> setDepartureTo(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="filter-section">
            <h4 className="filter-section-title">Miasto wylotu</h4>
            <div className="filters-grid">
              <div className="filter-field">
                <label htmlFor="f-origin">Miasto</label>
                <input id="f-origin" className="input" type="text" value={originCity} onChange={(e)=>setOriginCity(e.target.value)} placeholder="np. Warszawa" />
              </div>
            </div>
          </div>

          <div className="filter-section">
            <h4 className="filter-section-title">Udogodnienia (wszystkie muszą wystąpić)</h4>
            <div className="amenities-cloud">
              {availableAmenities.length === 0 && <p style={{ fontSize:12, color:'var(--muted)' }}>Brak danych o udogodnieniach.</p>}
              {availableAmenities.map(a => (
                <button
                  type="button"
                  key={a}
                  className={amenities.includes(a) ? 'chip active' : 'chip'}
                  onClick={() => toggleAmenity(a)}
                >{a}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="button ghost" onClick={reset}>Wyczyść</button>
          <button type="button" className="button" onClick={apply}>Zastosuj</button>
        </div>
      </div>
    </div>
  );
}