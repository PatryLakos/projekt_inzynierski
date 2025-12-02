import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { getMyBookings, cancelMyBooking } from '../api/bookings';

export default function MyBookingsPage() {
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        setError('');
        const data = await getMyBookings();
        if (active) setItems(data || []);
      } catch (e) {
        if (active)
          setError(
            e?.response?.data?.message ||
              e?.response?.data?.error ||
              e.message ||
              'Nie udało się pobrać rezerwacji'
          );
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleCancel = async (bookingId) => {
    if (!bookingId) return;
    const ok = window.confirm('Czy na pewno chcesz anulować tę rezerwację?');
    if (!ok) return;
    try {
      setActionMsg('Anulowanie rezerwacji...');
      await cancelMyBooking(bookingId);
      // refresh list
      const data = await getMyBookings();
      setItems(data || []);
      setActionMsg('Rezerwacja została anulowana.');
      setTimeout(()=>setActionMsg(''), 3000);
    } catch (e) {
      const msg = e?.response?.data?.message || e.message || 'Nie udało się anulować rezerwacji';
      setError(msg);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: 24 }}>
        <p>
          Musisz być zalogowany aby zobaczyć swoje rezerwacje.{' '}
          <Link to="/login">Zaloguj się</Link>
        </p>
      </div>
    );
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

  return (
    <div className="container" style={{ padding: 24 }}>
      <h1 style={{ marginTop: 0 }}>Moje rezerwacje</h1>
      {loading && <p className="muted">Ładowanie…</p>}
      {error && (
        <p style={{ color: 'crimson', fontWeight: 600 }}>{error}</p>
      )}
      {actionMsg && (
        <p className="muted" style={{ fontWeight: 600 }}>{actionMsg}</p>
      )}
      {!loading && items.length === 0 && !error && (
        <p className="muted">Nie masz jeszcze żadnych rezerwacji.</p>
      )}

      <div
        style={{
          display: 'grid',
          gap: 16,
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          marginTop: 24,
        }}
      >
        {items.map((b) => {
          const img =
            (Array.isArray(b.images) && b.images[0]) ||
            b.offer_image ||
            `https://picsum.photos/seed/booking-${b.id}/800/600`;
          const start = b.start_date
            ? new Date(b.start_date).toLocaleDateString('pl-PL')
            : '';
          const end = b.end_date
            ? new Date(b.end_date).toLocaleDateString('pl-PL')
            : '';
          const dateRange = start && end ? `${start} – ${end}` : start || end;

          const startDateObj = b.start_date ? new Date(b.start_date) : null;
          const today = new Date();
          const daysLeft = startDateObj ? Math.ceil((startDateObj - today) / (1000 * 60 * 60 * 24)) : null;
          const cancelDisabled = b.status === 'cancelled' || (daysLeft != null && daysLeft < 7);

          return (
            <div key={b.id} className="card">
              <div className="card-body" style={{ display: 'grid', gap: 8 }}>
                <div
                  style={{
                    position: 'relative',
                    paddingBottom: '56%',
                    background: '#eee',
                    borderRadius: 8,
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={img}
                    alt={b.title || b.offer_title || 'Oferta'}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: 8,
                      top: 8,
                      padding: '2px 8px',
                      borderRadius: 999,
                      fontSize: 11,
                      fontWeight: 700,
                      color: b.status === 'cancelled' ? '#fff' : '#0f172a',
                      background: b.status === 'cancelled' ? '#b91c1c' : 'rgba(255,255,255,0.9)',
                      border: b.status === 'cancelled' ? '1px solid #991b1b' : '1px solid #e5e7eb',
                    }}
                  >
                    {b.status}
                  </div>
                </div>
                <h3 style={{ margin: '4px 0 0', fontSize: 16 }}>
                  {b.title || b.offer_title}
                </h3>
                {b.location && (
                  <p className="muted" style={{ margin: 0, fontSize: 12 }}>
                    {b.location}
                  </p>
                )}
                {dateRange && (
                  <p className="muted" style={{ margin: 0, fontSize: 12 }}>
                    {dateRange}
                  </p>
                )}
                <p style={{ margin: 0, fontSize: 13 }}>
                  Goście: <strong>{b.guests}</strong>
                </p>
                <p style={{ margin: 0, fontSize: 13 }}>
                  Suma:{' '}
                  <strong>
                    {b.total_price != null
                      ? `${Number(b.total_price).toLocaleString('pl-PL')} PLN`
                      : '-'}
                  </strong>
                </p>
                {(b.board || b.departure_board) && (
                  <p className="muted" style={{ margin: 0, fontSize: 12 }}>
                    Wyżywienie: {boardLabel(b.board || b.departure_board)}
                  </p>
                )}
                {(b.origin_city || b.departure_city || b.transport) && (
                  <p className="muted" style={{ margin: 0, fontSize: 12 }}>
                    {b.origin_city || b.departure_city}
                    {b.transport ? ` · ${b.transport}` : ''}
                  </p>
                )}
                <div style={{ marginTop: 6, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Link
                    to={`/offer/${b.offer_id}`}
                    style={{ fontSize: 13, fontWeight: 600 }}
                  >
                    Zobacz ofertę
                  </Link>
                  <Link
                    to={`/my-bookings/${b.id}`}
                    style={{ fontSize: 13, fontWeight: 600 }}
                  >
                    Zobacz szczegóły
                  </Link>
                  {b.status !== 'cancelled' && (
                    <button
                      type="button"
                      className="button ghost"
                      style={{ fontSize: 13, padding: '6px 10px' }}
                      onClick={() => handleCancel(b.id)}
                      disabled={cancelDisabled}
                      title={cancelDisabled && daysLeft != null && daysLeft < 7 ? `Nie można anulować na ${daysLeft} dni przed wyjazdem` : undefined}
                    >
                      Anuluj rezerwację
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
