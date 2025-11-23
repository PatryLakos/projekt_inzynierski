import { Link, useNavigate } from "react-router-dom";
import { useState } from 'react';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { favoriteOffer, unfavoriteOffer } from '../api/offers';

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
  const fmt = (d) => {
    if (!d) return "";
    try { return new Date(d).toLocaleDateString("pl-PL"); } catch { return String(d); }
  };
  const boardLabel = (b) => {
    switch (b) {
      case 'BB': return 'Śniadania (BB)';
      case 'HB': return 'Śniadanie i obiadokolacja (HB)';
      case 'FB': return 'Pełne wyżywienie (FB)';
      case 'AI': return 'All Inclusive (AI)';
      case 'UAI': return 'Ultra All Inclusive (UAI)';
      default: return 'All inclusive';
    }
  };
  return (
    <article className={`offer-card ${className}`.trim()}>
      <div className="offer-thumb-wrap" style={{ position:'relative' }}>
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
        <button
          type="button"
          aria-label={isFav ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}
          onClick={toggleFavorite}
          disabled={favLoading}
          style={{
            position:'absolute', top:6, right:6,
            width:34, height:34,
            border:'none',
            background:'rgba(255,255,255,0.85)',
            backdropFilter:'blur(2px)',
            display:'flex', alignItems:'center', justifyContent:'center',
            borderRadius:'50%',
            cursor:'pointer',
            boxShadow:'0 2px 6px rgba(0,0,0,0.15)',
            padding:0,
            transition:'transform .15s ease, background .3s ease',
            transform:favLoading ? 'scale(0.9)' : 'scale(1.0)',
            opacity:favLoading ? 0.7 : 1
          }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill={isFav ? '#e0245e' : 'none'}
            stroke={isFav ? '#e0245e' : '#555'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              filter: isFav ? 'drop-shadow(0 0 2px rgba(224,36,94,0.35))': 'none',
              transition:'all .25s ease',
              display:'block',
              transform:'translateX(-1px) translateY(1px)'
            }}
          >
            <path d="M20.8 4.6c-1.8-1.8-4.7-1.8-6.5 0l-.8.8-.8-.8c-1.8-1.8-4.7-1.8-6.5 0-1.8 1.8-1.8 4.7 0 6.5l.8.8 6.5 6.5 6.5-6.5.8-.8c1.8-1.8 1.8-4.7 0-6.5z" />
          </svg>
        </button>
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

        {offer.default_origin_city && (
          <div className="offer-row" style={{ marginTop:4 }}>
            <span className="offer-badge" style={{ fontWeight:500 }}>Wylot: {offer.default_origin_city}</span>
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

        {favError && <div style={{ color:'crimson', fontSize:11, marginTop:4 }}>{favError}</div>}
        <div className="offer-actions" style={{ marginTop:8 }}>
          <Link to={`/offer/${offer.id}`} className="button ghost">Szczegóły</Link>
        </div>
      </div>
    </article>
  );
}
