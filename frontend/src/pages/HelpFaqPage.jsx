import { useState } from 'react';
import { http } from '../api/client';

export default function HelpFaqPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState({ loading: false, error: '', ok: false });

  const validate = () => {
    if (!email || !email.includes('@')) return 'Podaj poprawny adres email';
    if (!message || message.trim().length < 10) return 'Wiadomość musi mieć co najmniej 10 znaków';
    return '';
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setStatus({ loading: false, error: err, ok: false }); return; }
    setStatus({ loading: true, error: '', ok: false });
    try {
      // Backend endpoint placeholder: POST /support
      await http.post('/support', { email: email.trim(), message: message.trim() });
      setStatus({ loading: false, error: '', ok: true });
      setEmail('');
      setMessage('');
    } catch (e) {
      const msg = e?.response?.data?.message || e?.message || 'Nie udało się wysłać wiadomości';
      setStatus({ loading: false, error: msg, ok: false });
    }
  };

  return (
    <section className="container" style={{ maxWidth: 820, margin: '0 auto', padding: '24px 0 32px' }}>
      <h1 style={{ marginTop: 0 }}>Pomoc i FAQ</h1>
      <p className="muted" style={{ marginTop: 4 }}>Masz pytanie? Wyślij je do administratora przez formularz.</p>
      <div style={{ marginTop: 8 }}>
        <a href="/help/mine" className="button ghost" style={{ padding: '6px 12px' }}>Moje pytania</a>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <form className="card-body" onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gap: 6 }}>
            <label>Email</label>
            <input
              className="input"
              type="email"
              placeholder="twoj.email@przyklad.pl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gap: 6 }}>
            <label>Treść pytania</label>
            <textarea
              className="input"
              rows={6}
              placeholder="Opisz swoje pytanie lub problem..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          {status.error && (
            <p style={{ color: 'crimson', margin: 0 }}>{status.error}</p>
          )}
          {status.ok && (
            <p style={{ color: 'green', margin: 0 }}>Wiadomość wysłana. Dziękujemy!</p>
          )}

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="submit" className="button" disabled={status.loading}>
              {status.loading ? 'Wysyłanie...' : 'Wyślij pytanie'}
            </button>
          </div>
        </form>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-body" style={{ display: 'grid', gap: 8 }}>
          <strong>Najczęstsze pytania (FAQ)</strong>
          <p className="muted">Sekcja FAQ pojawi się tutaj później.</p>
        </div>
      </div>
    </section>
  );
}
