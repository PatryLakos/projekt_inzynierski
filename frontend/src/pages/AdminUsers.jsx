import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getAdminUsers, updateUserRole, deleteUser } from '../api/admin';

export default function AdminUsers() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAdmin) {
      navigate('/', { replace: true });
      return;
    }
    refresh();
  }, [isAdmin, navigate]);

  async function refresh() {
    try {
      setLoading(true);
      const res = await getAdminUsers();
      setUsers(res.data);
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Nie udało się pobrać użytkowników');
    } finally {
      setLoading(false);
    }
  }

  async function onChangeRole(u, role) {
    setError('');
    setBusyId(u.id);
    try {
      await updateUserRole(u.id, role);
      await refresh();
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Zmiana roli nie powiodła się');
    } finally {
      setBusyId(null);
    }
  }

  async function onDelete(u) {
    if (!window.confirm(`Usunąć użytkownika ${u.email}? Tej operacji nie można cofnąć.`)) return;
    setError('');
    setBusyId(u.id);
    try {
      await deleteUser(u.id);
      await refresh();
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Usunięcie nie powiodło się');
    } finally {
      setBusyId(null);
    }
  }

  const rows = useMemo(() => users, [users]);

  if (!isAdmin) return null;
  if (loading) return <div>Ładowanie użytkowników...</div>;

  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ marginBottom: 16 }}>Użytkownicy</h1>
      {error && (
        <div style={{ color: 'var(--danger)', fontWeight: 600, marginBottom: 12 }}>{error}</div>
      )}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
          <thead>
            <tr style={{ background: 'var(--elev)' }}>
              <th style={th}>Email</th>
              <th style={th}>Imię i nazwisko</th>
              <th style={th}>Rola</th>
              <th style={th}>Utworzono</th>
              <th style={th}>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u, i) => (
              <tr key={u.id} style={{ background: i % 2 ? 'transparent' : 'rgba(0,0,0,0.02)' }}>
                <td style={td}>{u.email}</td>
                <td style={td}>{u.name}</td>
                <td style={{ ...td, fontWeight: 600 }}>
                  <select
                    className="select"
                    value={u.role}
                    onChange={(e) => onChangeRole(u, e.target.value)}
                    disabled={busyId === u.id}
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td style={td}>{formatDate(u.created_at)}</td>
                <td style={td}>
                  <button
                    className="button"
                    style={{ background: 'var(--danger)', color: 'white' }}
                    onClick={() => onDelete(u)}
                    disabled={busyId === u.id}
                  >
                    Usuń
                  </button>
                </td>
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
