import React, { useEffect, useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { http } from '../api/client';
import { useNavigate } from 'react-router-dom';
import { changePassword, deleteAccount } from '../api/auth';

export default function ProfilePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [freshUser, setFreshUser] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', repeat_new: '' });
  const [showPwPanel, setShowPwPanel] = useState(false);
  const [pwFieldErrors, setPwFieldErrors] = useState({ current_password: '', new_password: '', repeat_new: '' });
  const [delError, setDelError] = useState('');
  const [delLoading, setDelLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
      return;
    }
    (async () => {
      try {
        setError('');
        const res = await http.get('/users/me');
        setFreshUser(res.data);
      } catch (e) {
        setError(e?.response?.data?.message || e.message || 'Nie udało się pobrać danych profilu');
      } finally {
        setLoading(false);
      }
    })();
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) return null;
  if (loading) return <div style={{ padding: 24 }}>Ładowanie profilu...</div>;

  const u = freshUser || user;
  const created = u?.created_at ? new Date(u.created_at).toLocaleString('pl-PL') : '—';

  return (
    <div style={{ padding: 24, maxWidth: 760, margin: '0 auto', display: 'grid', gap: 24 }}>
      <h1 style={{ margin: 0 }}>Mój profil</h1>
      {error && (
        <div className="card" style={{ borderColor: 'crimson' }}>
          <div className="card-body" style={{ color: 'crimson', fontWeight: 600 }}>{error}</div>
        </div>
      )}
      <div className="card">
        <div className="card-body" style={{ display: 'grid', gap: 14 }}>
          <section style={{ display: 'grid', gap: 6 }}>
            <strong>Podstawowe dane</strong>
            <div style={row}><span className="muted">Imię:</span><span>{u?.name || '—'}</span></div>
            <div style={row}><span className="muted">Email:</span><span>{u?.email || '—'}</span></div>
            <div style={row}><span className="muted">Rola:</span><span>{u?.role === 'admin' ? 'Administrator' : 'Użytkownik'}</span></div>
            <div style={row}><span className="muted">Utworzono:</span><span>{created}</span></div>
          </section>
          <section style={{ display: 'grid', gap: 12 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <strong>Bezpieczeństwo</strong>
              <button
                type="button"
                className={showPwPanel ? 'button ghost' : 'button'}
                onClick={()=>{
                  setShowPwPanel(prev => {
                    if (!prev) { // otwieramy panel -> wyczyść komunikaty
                      setPwError('');
                      setPwSuccess('');
                    }
                    return !prev;
                  });
                }}
              >{showPwPanel ? 'Ukryj panel' : 'Zmień hasło'}</button>
            </div>
            {showPwPanel && (
              <>
                <div className="help-text" style={{ lineHeight: 1.4 }}>Aby zmienić hasło podaj swoje obecne hasło oraz nowe (min. 6 znaków).</div>
                <div style={{ display: 'grid', gap: 12, gridTemplateColumns: '1fr' }}>
                  <label>Obecne hasło
                    <input
                      type="password"
                      className="input"
                      value={pwForm.current_password}
                      autoComplete="current-password"
                      aria-invalid={!!pwFieldErrors.current_password}
                      onChange={e=>{ setPwForm({ ...pwForm, current_password: e.target.value }); if (pwFieldErrors.current_password) setPwFieldErrors(f=>({...f,current_password:''})); }}
                      onBlur={()=>{ if (!pwForm.current_password) setPwFieldErrors(f=>({...f,current_password:'Podaj obecne hasło'})); }}
                    />
                    {pwFieldErrors.current_password && <span style={errStyle}>{pwFieldErrors.current_password}</span>}
                  </label>
                  <label>Nowe hasło
                    <input
                      type="password"
                      className="input"
                      value={pwForm.new_password}
                      autoComplete="new-password"
                      aria-invalid={!!pwFieldErrors.new_password}
                      onChange={e=>{ setPwForm({ ...pwForm, new_password: e.target.value }); if (pwFieldErrors.new_password) setPwFieldErrors(f=>({...f,new_password:''})); }}
                      onBlur={()=>{
                        if (!pwForm.new_password) setPwFieldErrors(f=>({...f,new_password:'Podaj nowe hasło'}));
                        else if (pwForm.new_password.length < 6) setPwFieldErrors(f=>({...f,new_password:'Min. 6 znaków'}));
                      }}
                    />
                    {pwFieldErrors.new_password && <span style={errStyle}>{pwFieldErrors.new_password}</span>}
                  </label>
                  <label>Powtórz nowe
                    <input
                      type="password"
                      className="input"
                      value={pwForm.repeat_new}
                      autoComplete="new-password"
                      aria-invalid={!!pwFieldErrors.repeat_new}
                      onChange={e=>{ setPwForm({ ...pwForm, repeat_new: e.target.value }); if (pwFieldErrors.repeat_new) setPwFieldErrors(f=>({...f,repeat_new:''})); }}
                      onBlur={()=>{
                        if (!pwForm.repeat_new) setPwFieldErrors(f=>({...f,repeat_new:'Powtórz nowe hasło'}));
                        else if (pwForm.new_password && pwForm.repeat_new !== pwForm.new_password) setPwFieldErrors(f=>({...f,repeat_new:'Hasła nie są identyczne'}));
                      }}
                    />
                    {pwFieldErrors.repeat_new && <span style={errStyle}>{pwFieldErrors.repeat_new}</span>}
                  </label>
                </div>
                {pwError && <div style={{ color: 'crimson', fontWeight: 600 }}>{pwError}</div>}
                {pwSuccess && <div style={{ color: 'seagreen', fontWeight: 600 }}>{pwSuccess}</div>}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="button"
                    disabled={pwLoading}
                    onClick={async ()=>{
                      setPwError('');
                      setPwSuccess('');
                      setPwFieldErrors({ current_password:'', new_password:'', repeat_new:'' });
                      const { current_password, new_password, repeat_new } = pwForm;
                      let hasErr = false;
                      if (!current_password) { hasErr = true; setPwFieldErrors(f=>({...f,current_password:'Podaj obecne hasło'})); }
                      if (!new_password) { hasErr = true; setPwFieldErrors(f=>({...f,new_password:'Podaj nowe hasło'})); }
                      else if (new_password.length < 6) { hasErr = true; setPwFieldErrors(f=>({...f,new_password:'Min. 6 znaków'})); }
                      if (!repeat_new) { hasErr = true; setPwFieldErrors(f=>({...f,repeat_new:'Powtórz nowe hasło'})); }
                      else if (new_password && repeat_new !== new_password) { hasErr = true; setPwFieldErrors(f=>({...f,repeat_new:'Hasła nie są identyczne'})); }
                      if (hasErr) return;
                      try {
                        setPwLoading(true);
                        const resp = await changePassword({ current_password, new_password });
                        setPwSuccess('Hasło zostało zmienione');
                        setPwForm({ current_password: '', new_password: '', repeat_new: '' });
                      } catch (e) {
                        const msg = e?.response?.data?.message || e.message || 'Nie udało się zmienić hasła';
                        if (/invalid current password/i.test(msg)) {
                          setPwFieldErrors(f=>({...f,current_password:'Nieprawidłowe obecne hasło'}));
                        } else {
                          setPwError(msg);
                        }
                      } finally { setPwLoading(false); }
                    }}
                  >Zmień hasło</button>
                  <button
                    type="button"
                    className="button ghost"
                    onClick={()=>{ setPwForm({ current_password: '', new_password: '', repeat_new: '' }); setPwError(''); setPwSuccess(''); setPwFieldErrors({ current_password:'', new_password:'', repeat_new:'' }); }}
                  >Anuluj</button>
                </div>
              </>
            )}
          </section>
          <section style={{ display: 'grid', gap: 12 }}>
            <strong>Zarządzanie kontem</strong>
            {delError && <div style={{ color: 'crimson', fontWeight: 600 }}>{delError}</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="button ghost"
                disabled={delLoading}
                onClick={async ()=>{
                  if (!window.confirm('Czy na pewno chcesz usunąć konto? Tej operacji nie można cofnąć.')) return;
                  setDelError('');
                  try {
                    setDelLoading(true);
                    await deleteAccount();
                    logout();
                    navigate('/', { replace: true });
                  } catch (e) {
                    const msg = e?.response?.data?.message || e.message || 'Nie udało się usunąć konta';
                    setDelError(msg);
                  } finally {
                    setDelLoading(false);
                  }
                }}
              >Usuń konto</button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

const row = { display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 };
const errStyle = { display:'block', marginTop:4, fontSize:12, color:'crimson', fontWeight:500 };
