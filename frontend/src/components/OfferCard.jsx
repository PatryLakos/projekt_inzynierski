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
        <div className="offer-rating">⭐ {offer.rating}</div>
      </div>

      <div className="offer-body">
        <h3 className="offer-title">{offer.title}</h3>
        <p className="offer-sub">{offer.location}</p>

        {/* Dates are managed via departures; no fixed start/end on offer */}
        {(offer.default_departure_date || offer.default_return_date) && (
          <div className="offer-row date-row" style={{ marginTop: 4, marginBottom: 4 }}>
            <span className="offer-badge" style={{ fontWeight: 600 }}>
              {fmt(offer.default_departure_date) || "—"} → {fmt(offer.default_return_date) || "—"}
            </span>
          </div>
        )}

        <div className="offer-row">
          <strong className="offer-price">{offer.price} zł</strong>
          <span className="offer-badge">{boardLabel(offer.board)}</span>
        </div>

        <div className="offer-actions">
          <Link to={`/offer/${offer.id}`} className="button ghost">Szczegóły</Link>
        </div>
      </div>
    </article>
  );
}
