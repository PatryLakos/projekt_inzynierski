import { useEffect, useState } from 'react';
import { http } from '../api/client';
import { useAuth } from '../features/auth/AuthContext';

export default function AdminSupport() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await http.get('/support');
        if (active) setItems(data || []);
      } catch (e) {
        const msg = e?.response?.data?.message || e?.message || 'Nie udało się pobrać wiadomości';
        if (active) setError(msg);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const updateItem = async (id, changes) => {
    try {
      const { data } = await http.patch(`/support/${id}`, changes);
      setItems((prev) => prev.map((it) => it.id === id ? data : it));
    } catch (e) {
      const msg = e?.response?.data?.message || e?.message || 'Aktualizacja nie powiodła się';
      alert(msg);
    }
  };

  if (!isAdmin) {
    return <div className="container" style={{ padding: 24 }}><p>Brak uprawnień.</p></div>;
  }

  return (
    <section className="container" style={{ maxWidth: 1000, margin: '0 auto', padding: '24px 0 32px' }}>
      <h1 style={{ marginTop: 0 }}>Pytania użytkowników</h1>
      {loading && <p className="muted">Ładowanie…</p>}
      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}

      <div style={{ display: 'grid', gap: 12 }}>
        {items.map((it) => (
          <div key={it.id} className="card">
            <div className="card-body" style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <strong>{it.email}</strong>
                  <span className="muted" style={{ marginLeft: 8 }}>{new Date(it.created_at).toLocaleString('pl-PL')}</span>
                </div>
                <StatusBadge status={it.status} />
              </div>
              <div style={{ whiteSpace: 'pre-wrap' }}>{it.message}</div>
              <div style={{ display: 'grid', gap: 6 }}>
                <label>Notatki administratora</label>
                <textarea
                  className="input"
                  rows={3}
                  defaultValue={it.admin_notes || ''}
                  onBlur={(e) => updateItem(it.id, { admin_notes: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="button ghost" onClick={() => updateItem(it.id, { status: 'in_progress' })}>W toku</button>
                <button className="button ghost" onClick={() => updateItem(it.id, { status: 'answered' })}>Odpowiedziane</button>
                <button className="button ghost" onClick={() => updateItem(it.id, { status: 'closed' })}>Zamknięte</button>
              </div>
            </div>
          </div>
        ))}
        {!loading && !items.length && (
          <p className="muted">Brak wiadomości.</p>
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
