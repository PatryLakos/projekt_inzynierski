import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getAdminUsers } from '../api/admin';

export default function AdminUsers() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/', { replace: true });
      return;
    }
    (async () => {
      try {
        const res = await getAdminUsers();
        setUsers(res.data);
      } finally {
        setLoading(false);
      }
    })();
  }, [isAdmin, navigate]);

  const rows = useMemo(() => users, [users]);

  if (!isAdmin) return null;
  if (loading) return <div>Ładowanie użytkowników...</div>;

  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ marginBottom: 16 }}>Użytkownicy</h1>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
          <thead>
            <tr style={{ background: 'var(--card-bg, #f6f8fa)' }}>
              <th style={th}>Email</th>
              <th style={th}>Imię i nazwisko</th>
              <th style={th}>Rola</th>
              <th style={th}>Utworzono</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u, i) => (
              <tr key={u.id} style={{ background: i % 2 ? 'transparent' : 'rgba(0,0,0,0.02)' }}>
                <td style={td}>{u.email}</td>
                <td style={td}>{u.name}</td>
                <td style={{ ...td, fontWeight: 600 }}>{u.role}</td>
                <td style={td}>{formatDate(u.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const th = {
  textAlign: 'left',
  padding: '12px 14px',
  borderBottom: '1px solid var(--border, #e2e8f0)'
};

const td = {
  padding: '10px 14px',
  borderBottom: '1px solid var(--border, #e2e8f0)'
};

function formatDate(value) {
  if (!value) return '-';
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString('pl-PL', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  } catch {
    return String(value);
  }
}
