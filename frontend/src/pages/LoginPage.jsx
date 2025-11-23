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
    <section className="container" style={{ display: "grid", placeItems: "center", minHeight: "72vh" }}>
      <div className="card" style={{ width: "min(440px, 96%)" }}>
        <div className="card-body" style={{ display: "grid", gap: 14 }}>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Zaloguj się</h1>
          <p className="muted" style={{ margin: 0 }}>Wróć do rezerwacji lub kontynuuj zakupy</p>

          {error && <div style={{ color: "crimson", fontWeight: 600 }}>{error}</div>}

          <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
            <div>
              <label style={{ display: "block", marginBottom: 6 }}>Email</label>
              <input
                className="input"
                type="email"
                placeholder="np. jan.kowalski@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: 6 }}>Hasło</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8 }}>
                <input
                  className="input"
                  type={show ? "text" : "password"}
                  placeholder="••••••••"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="button ghost"
                  onClick={() => setShow((s) => !s)}
                  aria-label="Pokaż/ukryj hasło"
                >
                  {show ? "Ukryj" : "Pokaż"}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input type="checkbox" /> Zapamiętaj mnie
              </label>
              <Link to="#" className="review-link">Zapomniałeś hasła?</Link>
            </div>

            <button type="submit" className="button" style={{ padding: "12px 14px" }} disabled={loading}>
              {loading ? "Loguję..." : "Zaloguj się"}
            </button>
          </form>

          <div style={{ textAlign: "center" }}>
  <span className="muted">Nie masz konta? </span>
  <Link to="/register" className="review-link">Utwórz konto</Link>
</div>

        </div>
      </div>
    </section>
  );
}
