import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";

export default function LoginPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const loc = useLocation();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !pass) {
      setError("Podaj email i hasło");
      return;
    }
    try {
      setLoading(true);
      const { user } = await auth.loginWithCredentials({ email, password: pass });
      const redirectTo = loc.state?.redirectTo;
      if (redirectTo) {
        nav(redirectTo, { replace: true });
      } else if (user?.role === 'admin') {
        nav("/admin", { replace: true });
      } else {
        nav("/", { replace: true });
      }
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) {
        setError("Nieprawidłowy email lub hasło");
      } else {
        setError(err?.response?.data?.message || "Logowanie nie powiodło się");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-shell">
      <div className="auth-visual" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80')" }}>
        <span className="hero-badge" style={{ alignSelf: "flex-start" }}>Witaj ponownie 👋</span>
        <h2>Twoje wakacje czekają</h2>
        <p>Zaloguj się, aby zarządzać rezerwacjami i ulubionymi ofertami.</p>
      </div>

      <div className="auth-form-wrap">
        <div>
          <h1>Zaloguj się</h1>
          <p className="muted" style={{ margin: "6px 0 0" }}>Wróć do rezerwacji lub kontynuuj zakupy</p>
        </div>

        {error && <div className="alert alert-error" role="alert">{error}</div>}

        <form onSubmit={onSubmit} className="auth-form">
          <div>
            <label className="field-label" htmlFor="login-email">Email</label>
            <input
              id="login-email"
              className="input"
              type="email"
              placeholder="np. jan.kowalski@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div>
            <label className="field-label" htmlFor="login-pass">Hasło</label>
            <div className="input-group">
              <input
                id="login-pass"
                className="input"
                type={show ? "text" : "password"}
                placeholder="••••••••"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="input-addon"
                onClick={() => setShow((s) => !s)}
                aria-label="Pokaż/ukryj hasło"
              >
                {show ? "Ukryj" : "Pokaż"}
              </button>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 500 }}>
              <input type="checkbox" /> Zapamiętaj mnie
            </label>
            <Link to="#" className="review-link" style={{ fontSize: 14 }}>Zapomniałeś hasła?</Link>
          </div>

          <button type="submit" className="button lg" disabled={loading}>
            {loading ? "Loguję..." : "Zaloguj się"}
          </button>
        </form>

        <div style={{ textAlign: "center", fontSize: 14 }}>
          <span className="muted">Nie masz konta? </span>
          <Link to="/register" className="review-link">Utwórz konto</Link>
        </div>
      </div>
    </section>
  );
}
