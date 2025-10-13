import { Link } from "react-router-dom";

export default function OfferCard({ offer }) {
  return (
    <article className="offer-card">
      <div className="offer-thumb-wrap">
        <img className="offer-thumb" src={offer.image} alt={offer.title} />
        <div className="offer-rating">⭐ {offer.rating}</div>
      </div>

      <div className="offer-body">
        <h3 className="offer-title">{offer.title}</h3>
        <p className="offer-sub">{offer.location}</p>

        <div className="offer-row">
          <strong className="offer-price">{offer.price} zł</strong>
          <span className="offer-badge">All inclusive</span>
        </div>

        <div className="offer-actions">
          <Link to={`/offer/${offer.id}`} className="button ghost">Szczegóły</Link>
        </div>
      </div>
    </article>
  );
}
