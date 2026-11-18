import { useEffect, useState } from 'react';
import { getMyFavorites } from '../api/offers';
import { useAuth } from '../features/auth/AuthContext';
import { Link } from 'react-router-dom';

export default function FavoritesPage() {
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(()=>{
    let active = true;
    if (!isAuthenticated) { setLoading(false); return; }
    (async ()=>{
      try {
        setError('');
        const favs = await getMyFavorites();
        if (active) setItems(favs);
      } catch(e) {
        if (active) setError(e?.response?.data?.message || e.message || 'Nie udało się pobrać ulubionych');
      } finally { if (active) setLoading(false); }
    })();
    return ()=>{ active = false; };
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <div className="container" style={{ padding: 24 }}>
      <p>Musisz być zalogowany aby zobaczyć ulubione oferty. <Link to="/login">Zaloguj się</Link></p>
    </div>;
  }

  const boardLabel = (code) => {
    switch ((code || '').toString()) {
      case 'BB': return 'Śniadania (BB)';
      case 'HB': return 'Śniadanie i obiadokolacja (HB)';
      case 'FB': return 'Pełne wyżywienie (FB)';
      case 'AI': return 'All Inclusive (AI)';
      case 'UAI': return 'Ultra All Inclusive (UAI)';
      default: return code || '';
    }
  };

  return <div className="container" style={{ padding: 24 }}>
    <h1 style={{ marginTop:0 }}>Ulubione oferty</h1>
    {loading && <p className="muted">Ładowanie…</p>}
    {error && <p style={{ color:'var(--danger)', fontWeight:600 }}>{error}</p>}
    {!loading && items.length === 0 && !error && <p className="muted">Brak polubionych ofert.</p>}
    <div style={{ display:'grid', gap:16, gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', marginTop:24 }}>
      {items.map(o => (
        <Link
          to={`/offer/${o.id}`}
          key={o.id}
          className="card"
          style={{ textDecoration:'none', color:'inherit' }}
        >
          <div className="card-body" style={{ display:'grid', gap:8 }}>
            <div style={{ position:'relative', paddingBottom:'56%', background:'var(--elev)', borderRadius:8, overflow:'hidden' }}>
              <img src={o.image || (Array.isArray(o.images) && o.images[0]) || `https://picsum.photos/seed/fav-${o.id}/800/600`} alt={o.title} style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover' }} />
              <div style={{ position:'absolute', top:8, right:8, background:'rgba(255,255,255,0.85)', padding:'4px 8px', borderRadius:20, fontSize:12 }}>❤️</div>
            </div>
            <h3 style={{ margin:'4px 0 0', fontSize:16 }}>{o.title}</h3>
            <p className="muted" style={{ margin:0, fontSize:12 }}>{o.location}</p>
            <div style={{ fontWeight:600 }}>{o.price != null ? `${Number(o.price).toLocaleString('pl-PL')} ${o.currency || 'PLN'}` : 'Sprawdź terminy'}</div>
            {o.board && <div className="muted" style={{ fontSize:12 }}>Wyżywienie: {boardLabel(o.board)}</div>}
          </div>
        </Link>
      ))}
    </div>
  </div>;
}
