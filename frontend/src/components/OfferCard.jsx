import { Link } from "react-router-dom";

export default function OfferCard({ offer, className = "" }) {
  const fmt = (d) => {
    if (!d) return "";
    try { return new Date(d).toLocaleDateString("pl-PL"); } catch { return String(d); }
  };
  const boardLabel = (b) => {
    switch (b) {
      case 'BB': return 'Śniadania (BB)';
      case 'HB': return 'HB';
      case 'FB': return 'FB';
      case 'AI': return 'All inclusive';
      case 'UAI': return 'Ultra All inclusive';
      default: return 'All inclusive';
    }
  };
  return (
    <article className={`offer-card ${className}`.trim()}>
      <div className="offer-thumb-wrap">
        <img className="offer-thumb" src={offer.image} alt={offer.title} />
        {offer.reviews_count > 0 ? (
          <div className="offer-review-box" style={{ position:'absolute', top:8, left:8, background:'#0159c9', color:'#fff', padding:'4px 8px', borderRadius:8, fontSize:12, fontWeight:600, boxShadow:'0 2px 6px rgba(0,0,0,0.15)' }}>
            {offer.reviews_avg != null ? `${Number(offer.reviews_avg).toFixed(1)}/10` : '—'}
          </div>
        ) : (
          <div className="offer-review-box" style={{ position:'absolute', top:8, left:8, background:'#888', color:'#fff', padding:'4px 8px', borderRadius:8, fontSize:12, fontWeight:600, opacity:0.85 }}>
            Brak opinii
          </div>
        )}
      </div>

      <div className="offer-body">
        <h3 className="offer-title" style={{ display:'flex', flexDirection:'column', gap:4 }}>
          <span>{offer.title}</span>
          <span className="hotel-stars" style={{ fontSize:13, fontWeight:500, color:'#444', display:'flex', alignItems:'center', gap:2 }}>
            {Array.from({ length: Math.max(1, Math.min(5, Math.round(offer.hotel_rating || offer.rating || 0))) }).map((_, i) => (
              <span key={i}>⭐</span>
            ))}
          </span>
        </h3>
        {/* Lokalizacja */}
        <p className="offer-sub" style={{ marginTop:4 }}>{offer.location}</p>

        {/* Data wyjazdu / powrotu */}
        {(offer.default_departure_date || offer.default_return_date) && (
          <div className="offer-row date-row" style={{ marginTop:4 }}>
            <span className="offer-badge" style={{ fontWeight:600 }}>
              {fmt(offer.default_departure_date) || "—"} → {fmt(offer.default_return_date) || "—"}
            </span>
          </div>
        )}

        {/* Rodzaj wyżywienia (z default departure lub pierwszego terminu) */}
        {offer.board && (
          <div className="offer-row" style={{ marginTop:4 }}>
            <span className="offer-badge" style={{ fontWeight:500 }}>{boardLabel(offer.board)}</span>
          </div>
        )}

        {/* Cena za osobę (z departures) */}
        <div className="offer-row" style={{ marginTop:6 }}>
          {offer.price != null ? (
            <strong className="offer-price">{Number(offer.price).toLocaleString('pl-PL')} zł /os</strong>
          ) : (
            <span className="offer-badge" style={{ background:'var(--elev)' }}>Cena w terminach</span>
          )}
        </div>

        <div className="offer-actions">
          <Link to={`/offer/${offer.id}`} className="button ghost">Szczegóły</Link>
        </div>
      </div>
    </article>
  );
}
