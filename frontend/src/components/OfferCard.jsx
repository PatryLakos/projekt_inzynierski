import { Link, useNavigate } from "react-router-dom";
import { useState } from 'react';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { favoriteOffer, unfavoriteOffer } from '../api/offers';
import { IconHeart, IconPin, IconCalendar, IconPlane, IconUtensils, IconArrowRight } from './Icons';

const fmt = (d) => {
  if (!d) return "";
  try { return new Date(d).toLocaleDateString("pl-PL", { day: "2-digit", month: "2-digit" }); } catch { return String(d); }
};

const boardLabel = (b) => {
  switch (b) {
    case 'BB': return 'Śniadania';
    case 'HB': return 'Śniadania i obiadokolacje';
    case 'FB': return 'Pełne wyżywienie';
    case 'AI': return 'All Inclusive';
    case 'UAI': return 'Ultra All Inclusive';
    default: return 'All Inclusive';
  }
};

export default function OfferCard({ offer, className = "" }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const [isFav, setIsFav] = useState(Boolean(offer.is_favorite));
  const [favLoading, setFavLoading] = useState(false);
  const [favError, setFavError] = useState('');

  const toggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!auth.isAuthenticated) {
      navigate('/login');
      return;
    }
    setFavError('');
    setFavLoading(true);
    try {
      if (isFav) {
        await unfavoriteOffer(offer.id);
        setIsFav(false);
      } else {
        await favoriteOffer(offer.id);
        setIsFav(true);
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Błąd ulubionych';
      setFavError(msg);
    } finally {
      setFavLoading(false);
    }
  };

  const stars = Math.max(1, Math.min(5, Math.round(offer.hotel_rating || offer.rating || 0)));
  const hasDates = offer.default_departure_date || offer.default_return_date;

  return (
    <Link to={`/offer/${offer.id}`} className={`offer-card ${className}`.trim()}>
      <div className="offer-thumb-wrap">
        <img className="offer-thumb" src={offer.image} alt={offer.title} loading="lazy" />
        {offer.reviews_count > 0 ? (
          <div className="offer-review-box">
            <span className="score">{offer.reviews_avg != null ? Number(offer.reviews_avg).toFixed(1) : '—'}</span>
            <span>{offer.reviews_count} opinii</span>
          </div>
        ) : (
          <div className="offer-review-box empty">Brak opinii</div>
        )}
        <button
          type="button"
          className={`fav-btn ${isFav ? 'is-fav' : ''}`}
          aria-label={isFav ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}
          aria-pressed={isFav}
          onClick={toggleFavorite}
          disabled={favLoading}
        >
          <IconHeart />
        </button>
        {offer.location && (
          <span className="offer-location-pill"><IconPin /> {offer.location}</span>
        )}
      </div>

      <div className="offer-body">
        <div>
          <div className="hotel-stars" aria-label={`${stars} gwiazdek`}>{'★'.repeat(stars)}</div>
          <h3 className="offer-title">{offer.title}</h3>
        </div>

        <div className="offer-meta">
          {hasDates && (
            <span className="offer-badge">
              <IconCalendar /> {fmt(offer.default_departure_date) || "—"} – {fmt(offer.default_return_date) || "—"}
            </span>
          )}
          {offer.default_origin_city && (
            <span className="offer-badge"><IconPlane /> {offer.default_origin_city}</span>
          )}
          {offer.board && (
            <span className="offer-badge"><IconUtensils /> {boardLabel(offer.board)}</span>
          )}
        </div>

        <div className="offer-footer price-row">
          <div>
            {offer.price != null ? (
              <>
                <span className="offer-price-label">cena od</span>
                <strong className="offer-price">
                  {Number(offer.price).toLocaleString('pl-PL')} zł <small>/ os.</small>
                </strong>
              </>
            ) : (
              <span className="offer-price-label">Cena w terminach</span>
            )}
          </div>
          <span className="offer-go" aria-hidden="true"><IconArrowRight /></span>
        </div>

        {favError && <div className="offer-error">{favError}</div>}
      </div>
    </Link>
  );
}
