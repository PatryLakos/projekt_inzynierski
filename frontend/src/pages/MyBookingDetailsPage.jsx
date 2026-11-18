import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { http } from '../api/client';
import { useAuth } from '../features/auth/AuthContext';
 

export default function MyBookingDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [details, setDetails] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    let active = true;
    (async () => {
      try {
        setError('');
        const { data } = await http.get(`/bookings/${id}/details`);
        if (active) setDetails(data);
      } catch (e) {
        if (!active) return;
        const msg =
          e?.response?.data?.message ||
          e?.response?.data?.error ||
          e.message ||
          'Nie udało się pobrać szczegółów rezerwacji';
        setError(msg);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, isAuthenticated]);

  const handleConfirmBooking = async (method) => {
    if (!id) return;
    if (!window.confirm('Czy na pewno chcesz potwierdzić rezerwację?')) return;
    try {
      setError('');
      setLoading(true);
      const payload = {
        payment_method: method,
      };
      await http.post(`/bookings/${id}/confirm`, payload);
      setDetails((prev) => ({ ...prev, status: 'confirmed' }));
      alert('Rezerwacja została potwierdzona');
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        e?.response?.data?.error ||
        e.message ||
        'Nie udało się potwierdzić rezerwacji';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: 24 }}>
        <p>
          Musisz być zalogowany aby zobaczyć szczegóły rezerwacji.{' '}
          <Link to="/login">Zaloguj się</Link>
        </p>
      </div>
    );
  }

  if (!id) {
    return (
      <div className="container" style={{ padding: 24 }}>
        <p>Nieprawidłowe ID rezerwacji.</p>
      </div>
    );
  }

  const start = details?.start_date
    ? new Date(details.start_date).toLocaleDateString('pl-PL')
    : '';
  const end = details?.end_date
    ? new Date(details.end_date).toLocaleDateString('pl-PL')
    : '';
  const dateRange = start && end ? `${start} – ${end}` : start || end;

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
    <div className="container" style={{ padding: 24, maxWidth: 960, margin: '0 auto' }}>
      <button
        type="button"
        className="button ghost"
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16, padding: '6px 12px', fontSize: 13 }}
      >
        ← Wróć
      </button>

      <h1 style={{ marginTop: 0 }}>Szczegóły rezerwacji</h1>

      {loading && <p className="muted">Ładowanie…</p>}
      {error && (
        <p style={{ color: 'var(--danger)', fontWeight: 600 }}>{error}</p>
      )}

      {!loading && !error && details && (
        <div style={{ display: 'grid', gap: 16 }}>
          {/* Główne info */}
          <div className="card">
            <div className="card-body" style={{ display: 'grid', gap: 14, gridTemplateColumns: '220px 1fr' }}>
              <div
                style={{
                  width: '100%',
                  aspectRatio: '4/3',
                  borderRadius: 12,
                  overflow: 'hidden',
                  background: 'var(--elev)',
                }}
              >
                <img
                  src={
                    details.offer_image ||
                    (Array.isArray(details.images) && details.images[0]) ||
                    `https://picsum.photos/seed/booking-${details.id}/800/600`
                  }
                  alt={details.offer_title || 'Oferta'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
              <div style={{ display: 'grid', gap: 6 }}>
                <h2 style={{ margin: 0 }}>{details.offer_title}</h2>
                {details.location && (
                  <p className="muted" style={{ margin: 0 }}>
                    {details.location}
                  </p>
                )}
                {dateRange && (
                  <p className="muted" style={{ margin: 0 }}>
                    Termin: {dateRange}
                  </p>
                )}
                <p style={{ margin: 0 }}>
                  Goście: <strong>{details.guests}</strong>
                </p>
                <p style={{ margin: 0 }}>
                  Status: <strong>{details.status === 'confirmed' ? 'Opłacone' : details.status}</strong>
                </p>
                {(details.board || details.departure_board) && (
                  <p style={{ margin: 0 }}>
                    Wyżywienie: <strong>{boardLabel(details.board || details.departure_board)}</strong>
                  </p>
                )}
                {(details.origin_city || details.departure_city || details.transport) && (
                  <p className="muted" style={{ margin: 0 }}>
                    {details.origin_city || details.departure_city}
                    {details.transport ? ` · ${details.transport}` : ''}
                  </p>
                )}
                <p style={{ marginTop: 8, fontSize: 16 }}>
                  Suma:{' '}
                  <strong>
                    {details.total_price != null
                      ? `${Number(details.total_price).toLocaleString('pl-PL')} PLN`
                      : '-'}
                  </strong>
                </p>
                <div style={{ marginTop: 4 }}>
                  <Link to={`/offer/${details.offer_id}`}>Przejdź do oferty</Link>
                </div>
              </div>
            </div>
          </div>

          {/* Adres rozliczeniowy */}
          <div className="card">
            <div className="card-body" style={{ display: 'grid', gap: 6 }}>
              <strong>Adres rozliczeniowy</strong>
              {details.billing_address ? (
                <div style={{ lineHeight: 1.5 }}>
                  {(details.billing_address.first_name || details.billing_address.last_name) && (
                    <div>
                      {details.billing_address.first_name || ''} {details.billing_address.last_name || ''}
                    </div>
                  )}
                  <div>{details.billing_address.street}</div>
                  <div>
                    {details.billing_address.postal_code} {details.billing_address.city}
                  </div>
                  <div>{details.billing_address.country}</div>
                  {details.billing_address.notes && (
                    <div className="muted">Uwagi: {details.billing_address.notes}</div>
                  )}
                </div>
              ) : (
                <span className="muted">Brak danych adresowych.</span>
              )}
            </div>
          </div>

          {/* Podróżni */}
          <div className="card">
            <div className="card-body" style={{ display: 'grid', gap: 8 }}>
              <strong>Podróżni</strong>
              {Array.isArray(details.travellers) && details.travellers.length ? (
                <div
                  style={{
                    display: 'grid',
                    gap: 8,
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                  }}
                >
                  {details.travellers.map((t, i) => (
                    <div
                      key={t.id || `${t.email}-${i}`}
                      className="card"
                      style={{ padding: 10, background: 'var(--surface)' }}
                    >
                      <div style={{ fontWeight: 600 }}>
                        {t.first_name} {t.last_name}
                      </div>
                      <div className="muted">{t.email}</div>
                      {t.phone && <div className="muted">{t.phone}</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <span className="muted">Brak podróżnych.</span>
              )}
            </div>
          </div>

          {/* Sekcja płatnika nie edytowalna w szczegółach – dane w adresie */}
        </div>
      )}
    </div>
  );
}
