import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register as apiRegister } from "../api/auth";

export default function RegisterPage() {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [terms, setTerms] = useState(false);

  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!name || !email || !pass || !pass2) { setError("Uzupełnij wszystkie pola"); return; }
    if (!email.includes("@")) { setError("Podaj poprawny email"); return; }
    if (pass.length < 6) { setError("Hasło musi mieć min. 6 znaków"); return; }
    if (pass !== pass2) { setError("Hasła się nie zgadzają"); return; }
    if (!terms) { setError("Musisz zaakceptować regulamin, aby założyć konto i móc się zalogować."); return; }
    try {
      setLoading(true);
      await apiRegister({ name, email, password: pass });
      nav("/login", { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.message || "Nie udało się założyć konta";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-shell">
      <div className="auth-visual" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1400&q=80')" }}>
        <span className="hero-badge" style={{ alignSelf: "flex-start" }}>Dołącz do nas ✈️</span>
        <h2>Planuj podróże szybciej</h2>
        <p>Zapisuj ulubione oferty, śledź rezerwacje i kontaktuj się ze wsparciem w jednym miejscu.</p>
      </div>

      <div className="auth-form-wrap">
        <div>
          <h1>Utwórz konto</h1>
          <p className="muted" style={{ margin: "6px 0 0" }}>Załóż konto, by szybciej rezerwować</p>
        </div>

        {error && <div className="alert alert-error" role="alert">{error}</div>}

        <form onSubmit={onSubmit} className="auth-form">
          <div>
            <label className="field-label" htmlFor="reg-name">Imię i nazwisko</label>
            <input id="reg-name" className="input" placeholder="np. Jan Kowalski" value={name} onChange={(e)=>setName(e.target.value)} autoComplete="name" />
          </div>

          <div>
            <label className="field-label" htmlFor="reg-email">Email</label>
            <input id="reg-email" className="input" type="email" placeholder="np. jan.kowalski@mail.com" value={email} onChange={(e)=>setEmail(e.target.value)} autoComplete="email" />
          </div>

          <div className="form-row">
            <div>
              <label className="field-label" htmlFor="reg-pass">Hasło</label>
              <div className="input-group">
                <input id="reg-pass" className="input" type={show ? "text" : "password"} placeholder="min. 6 znaków" value={pass} onChange={(e)=>setPass(e.target.value)} autoComplete="new-password" />
                <button type="button" className="input-addon" onClick={()=>setShow(s=>!s)} aria-label="Pokaż/ukryj hasło">{show ? "Ukryj" : "Pokaż"}</button>
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="reg-pass2">Powtórz hasło</label>
              <input id="reg-pass2" className="input" type={show ? "text" : "password"} placeholder="••••••••" value={pass2} onChange={(e)=>setPass2(e.target.value)} autoComplete="new-password" />
            </div>
          </div>

          <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 500 }}>
            <input type="checkbox" checked={terms} onChange={(e)=>setTerms(e.target.checked)} /> Akceptuję regulamin i politykę prywatności
          </label>

          <button type="submit" className="button lg" disabled={loading}>
            {loading ? "Rejestruję..." : "Zarejestruj się"}
          </button>
        </form>

        <div style={{ textAlign: "center", fontSize: 14 }}>
          <span className="muted">Masz już konto? </span>
          <Link to="/login" className="review-link">Zaloguj się</Link>
        </div>
      </div>
    </section>
  );
}
