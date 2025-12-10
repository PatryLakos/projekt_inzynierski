import React, { useEffect, useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getAdminBookings } from '../api/admin';
import { http } from '../api/client'; // NEW: for details fetch

export default function AdminBookings() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // NEW: details state
  const [selectedId, setSelectedId] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  useEffect(() => {
    if (!isAdmin) {
      navigate('/', { replace: true });
      return;
    }
    (async () => {
      try {
        const res = await getAdminBookings();
        setBookings(res.data);
      } finally {
        setLoading(false);
      }
    })();
  }, [isAdmin, navigate]);

  // NEW: open/toggle details
  const openDetails = async (id) => {
    if (selectedId === id) {
      setSelectedId(null);
      setDetails(null);
      setDetailError('');
      return;
    }
    setSelectedId(id);
    setDetails(null);
    setDetailError('');
    setDetailLoading(true);
    try {
      // was: /admin/bookings/:id (404)
      const { data } = await http.get(`/bookings/${id}/details`);
      setDetails(data);
    } catch (e) {
      setDetailError(e?.response?.data?.message || e?.message || 'Nie udało się pobrać szczegółów rezerwacji.');
    } finally {
      setDetailLoading(false);
    }
  };

  if (!isAdmin) return null;
  if (loading) return <div style={{ padding: 24 }}>Ładowanie rezerwacji...</div>;

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto', display: 'grid', gap: 16 }}>
      <h1 style={{ margin: 0 }}>Rezerwacje użytkowników</h1>

      {/* Nagłówek tabeli */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '90px 1fr 1fr 120px 140px 32px',
          gap: 12,
          padding: '10px 14px',
          fontSize: 12,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '.4px',
          border: '1px solid var(--border, #e2e8f0)',
          borderRadius: 8,
          background: 'var(--card-bg, #f6f8fa)'
        }}
      >
        <span>ID</span>
        <span>Oferta</span>
        <span>Użytkownik</span>
        <span>Status</span>
        <span>Kwota</span>
        <span />
      </div>

      {/* Wiersze */}
      <div style={{ display: 'grid', gap: 10 }}>
        {bookings.map((b) => {
          const active = selectedId === b.id;
          return (
            <div key={b.id} style={{ display: 'grid', gap: 8 }}>
              <button
                type="button"
                onClick={() => openDetails(b.id)}
                style={{
                  all: 'unset',
                  cursor: 'pointer',
                  display: 'grid',
                  alignItems: 'center',
                  gridTemplateColumns: '90px 1fr 1fr 120px 140px 32px',
                  gap: 12,
                  padding: '12px 14px',
                  border: '1px solid ' + (active ? 'var(--primary, #6366f1)' : 'var(--border, #e2e8f0)'),
                  borderRadius: 8,
                  background: active ? 'color-mix(in srgb, var(--primary, #6366f1) 8%, #fff)' : '#fff',
                  boxShadow: active ? '0 0 0 2px rgba(99,102,241,.12)' : 'none',
                  transition: 'background .15s, border-color .15s'
                }}
              >
                <span style={{ fontWeight: 700 }}>#{b.id}</span>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {b.offer_title || b.title || '—'}
                </span>
                <span style={{ fontSize: 13, color: '#555', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {b.user_email || b.email || '—'}
                </span>
                <StatusBadge status={b.status} />
                <span style={{ fontWeight: 700 }}>{Number(b.total_price || 0).toLocaleString('pl-PL')} zł</span>
                <span
                  aria-hidden
                  style={{
                    fontSize: 18,
                    lineHeight: '18px',
                    transform: active ? 'rotate(90deg)' : 'rotate(0deg)',
                    transition: '.2s',
                    justifySelf: 'end',
                    opacity: .6
                  }}
                >
                  ▶
                </span>
              </button>

              {/* Szczegóły (expand) */}
              {active && (
                <div
                  className="card"
                  style={{
                    borderLeft: '3px solid var(--primary, #6366f1)',
                    background: 'linear-gradient(90deg, #f8f9ff, #ffffff)',
                    marginLeft: 4
                  }}
                >
                  <div className="card-body" style={{ display: 'grid', gap: 14 }}>
                    {detailLoading && <div>Ładowanie szczegółów...</div>}
                    {detailError && <div style={{ color: 'crimson', fontWeight: 600 }}>{detailError}</div>}

                    {!detailLoading && !detailError && (
                      <>
                        {/* Główne info o ofercie */}
                        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: '200px 1fr' }}>
                          <div
                            style={{
                              width: '100%',
                              aspectRatio: '4/3',
                              borderRadius: 8,
                              overflow: 'hidden',
                              background: '#f1f5f9'
                            }}
                          >
                            <img
                              src={
                                details?.offer_image ||
                                (Array.isArray(details?.images) && details.images[0]) ||
                                b.offer_image ||
                                ''
                              }
                              alt={details?.offer_title || b.offer_title || 'Oferta'}
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                              loading="lazy"
                            />
                          </div>
                          <div style={{ display: 'grid', gap: 6 }}>
                            <div style={{ fontWeight: 700, fontSize: 18 }}>
                              {details?.offer_title || b.offer_title || 'Oferta'}
                            </div>
                            <div style={{ color: '#555' }}>
                              {details?.location || b.location || ''}
                            </div>
                            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 6 }}>
                              <div>
                                <strong>Termin:</strong>{' '}
                                {formatDate(details?.start_date || b.start_date)} – {formatDate(details?.end_date || b.end_date)}
                              </div>
                              <div>
                                <strong>Goście:</strong> {details?.guests ?? b.guests ?? '—'}
                              </div>
                              <div>
                                <strong>Wyżywienie:</strong> {details?.board || b.board || '—'}
                              </div>
                              <div>
                                <strong>Transport:</strong> {details?.transport || b.transport || '—'}
                              </div>
                              <div>
                                <strong>Wylot:</strong>{' '}
                                {details?.departure_city || details?.origin_city || b.departure_city || '—'}
                              </div>
                              <div>
                                <strong>Status:</strong> {statusLabel(details?.status || b.status)}
                              </div>
                            </div>
                            <div style={{ marginTop: 8, fontSize: 16 }}>
                              <strong>Suma:</strong>{' '}
                              {Number(details?.total_price ?? b.total_price ?? 0).toLocaleString('pl-PL')} zł
                            </div>
                          </div>
                        </div>

                        {/* Adres rozliczeniowy */}
                        <div className="card" style={{ background: '#fff' }}>
                          <div className="card-body" style={{ display: 'grid', gap: 6 }}>
                            <strong>Adres rozliczeniowy</strong>
                            {details?.billing_address ? (
                              <div style={{ lineHeight: 1.5 }}>
                                <div>{details.billing_address.street}</div>
                                <div>
                                  {details.billing_address.postal_code}{' '}
                                  {details.billing_address.city}
                                </div>
                                <div>{details.billing_address.country}</div>
                                {details.billing_address.notes && (
                                  <div style={{ color: '#555' }}>Uwagi: {details.billing_address.notes}</div>
                                )}
                              </div>
                            ) : (
                              <span className="muted">Brak danych adresowych.</span>
                            )}
                          </div>
                        </div>

                        {/* Podróżni */}
                        <div className="card" style={{ background: '#fff' }}>
                          <div className="card-body" style={{ display: 'grid', gap: 8 }}>
                            <strong>Podróżni</strong>
                            {Array.isArray(details?.travellers) && details.travellers.length ? (
                              <div
                                style={{
                                  display: 'grid',
                                  gap: 8,
                                  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))'
                                }}
                              >
                                {details.travellers.map((t, i) => (
                                  <div
                                    key={t.id || `${t.email}-${i}`}
                                    className="card"
                                    style={{ padding: 10, background: '#fff' }}
                                  >
                                    <div style={{ fontWeight: 600 }}>
                                      {t.first_name} {t.last_name}
                                    </div>
                                    <div style={{ color: '#555' }}>{t.email}</div>
                                    {t.phone && <div style={{ color: '#777' }}>{t.phone}</div>}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span className="muted">Brak podróżnych.</span>
                            )}
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="button ghost"
                            onClick={() => {
                              setSelectedId(null);
                              setDetails(null);
                              setDetailError('');
                            }}
                            style={{ padding: '6px 12px', fontSize: 12 }}
                          >
                            Zamknij
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const colorMap = {
    pending: '#b7791f',
    confirmed: '#2f855a',
    cancelled: '#c53030',
    scheduled: '#3182ce',
    'in-progress': '#805ad5',
    completed: '#2d3748',
  };
  const bg = colorMap[status] || '#4a5568';
  return (
    <span
      style={{
        fontSize: 12,
        fontWeight: 700,
        padding: '4px 8px',
        borderRadius: 12,
        background: bg,
        color: '#fff',
        textTransform: 'uppercase',
        letterSpacing: '.4px',
        justifySelf: 'start'
      }}
    >
      {statusLabel(status)}
    </span>
  );
}

function statusLabel(status) {
  switch (status) {
    case 'pending':
      return 'Oczekująca';
    case 'confirmed':
      return 'Potwierdzona';
    case 'cancelled':
      return 'Anulowana';
    case 'scheduled':
      return 'Zaplanowana';
    case 'in-progress':
      return 'W trakcie';
    case 'completed':
      return 'Zakończona';
    default:
      return status ? String(status) : 'Nieznany';
  }
}

// NEW: date formatter
function formatDate(value) {
  if (!value) return '—';
  try {
    if (typeof value === 'string') {
      const raw = value.split('T')[0]; // YYYY-MM-DD
      const d = new Date(raw + 'T00:00:00');
      if (!isNaN(d)) return d.toLocaleDateString('pl-PL');
      return raw;
    }
    const d = new Date(value);
    if (!isNaN(d)) return d.toLocaleDateString('pl-PL');
    return String(value);
  } catch {
    return String(value);
  }
}
