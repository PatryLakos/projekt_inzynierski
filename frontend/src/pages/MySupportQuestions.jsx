import { useEffect, useState } from 'react';
import { http } from '../api/client';
import { useAuth } from '../features/auth/AuthContext';

export default function MySupportQuestions() {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!isAuthenticated) { setLoading(false); return; }
      setLoading(true);
      setError('');
      try {
        const { data } = await http.get('/support/mine');
        if (active) setItems(data || []);
      } catch (e) {
        const msg = e?.response?.data?.message || e?.message || 'Nie udało się pobrać pytań';
        if (active) setError(msg);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: 24 }}>
        <p>Musisz być zalogowany, aby zobaczyć swoje pytania.</p>
      </div>
    );
  }

  return (
    <section className="container" style={{ maxWidth: 900, margin: '0 auto', padding: '24px 0 32px' }}>
      <h1 style={{ marginTop: 0 }}>Moje pytania</h1>
      {loading && <p className="muted">Ładowanie…</p>}
      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
      <div style={{ display: 'grid', gap: 12 }}>
        {items.map((it) => (
          <div key={it.id} className="card">
            <div className="card-body" style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="muted">{new Date(it.created_at).toLocaleString('pl-PL')}</span>
                <StatusBadge status={it.status} />
              </div>
              <div style={{ whiteSpace: 'pre-wrap' }}>{it.message}</div>
              {it.admin_notes && (
                <div style={{ marginTop: 6 }}>
                  <strong>Notatki administratora:</strong>
                  <div className="muted" style={{ whiteSpace: 'pre-wrap' }}>{it.admin_notes}</div>
                </div>
              )}
            </div>
          </div>
        ))}
        {!loading && !items.length && (
          <p className="muted">Nie wysłałeś jeszcze żadnych pytań.</p>
        )}
      </div>
    </section>
  );
}

function StatusBadge({ status }) {
  const map = {
    new: { label: 'Nowe', color: '#6366f1' },
    in_progress: { label: 'W toku', color: '#f59e0b' },
    answered: { label: 'Odpowiedziane', color: '#22c55e' },
    closed: { label: 'Zamknięte', color: 'var(--muted)' },
  };
  const s = map[status] || { label: status || 'Nieznany', color: 'var(--muted)' };
  return (
    <span style={{
      padding: '4px 8px',
      borderRadius: 14,
      fontSize: 12,
      fontWeight: 600,
      color: 'white',
      background: s.color,
    }}>{s.label}</span>
  );
}
