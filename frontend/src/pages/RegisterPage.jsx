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
    <section className="container" style={{ display: "grid", placeItems: "center", minHeight: "72vh" }}>
      <div className="card" style={{ width: "min(480px, 96%)" }}>
        <div className="card-body" style={{ display: "grid", gap: 14 }}>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Utwórz konto</h1>
          <p className="muted" style={{ margin: 0 }}>Załóż konto, by szybciej rezerwować</p>

          {error && <div style={{ color: "crimson", fontWeight: 600 }}>{error}</div>}

          <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
            <div>
              <label style={{ display: "block", marginBottom: 6 }}>Imię i nazwisko</label>
              <input className="input" placeholder="np. Jan Kowalski" value={name} onChange={(e)=>setName(e.target.value)} />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: 6 }}>Email</label>
              <input className="input" type="email" placeholder="np. jan.kowalski@mail.com" value={email} onChange={(e)=>setEmail(e.target.value)} autoComplete="email" />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: 6 }}>Hasło</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8 }}>
                <input className="input" type={show ? "text" : "password"} placeholder="••••••••" value={pass} onChange={(e)=>setPass(e.target.value)} autoComplete="new-password" />
                <button type="button" className="button ghost" onClick={()=>setShow(s=>!s)} aria-label="Pokaż/ukryj hasło">{show ? "Ukryj" : "Pokaż"}</button>
              </div>
            </div>

            <div>
              <label style={{ display: "block", marginBottom: 6 }}>Powtórz hasło</label>
              <input className="input" type={show ? "text" : "password"} placeholder="••••••••" value={pass2} onChange={(e)=>setPass2(e.target.value)} autoComplete="new-password" />
            </div>

            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input type="checkbox" checked={terms} onChange={(e)=>setTerms(e.target.checked)} /> Akceptuję regulamin i politykę prywatności
            </label>

            <button type="submit" className="button" style={{ padding: "12px 14px" }} disabled={loading}>
              {loading ? "Rejestruję..." : "Zarejestruj się"}
            </button>
          </form>

          <div style={{ textAlign: "center" }}>
            <span className="muted">Masz już konto? </span>
            <Link to="/login" className="review-link">Zaloguj się</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
