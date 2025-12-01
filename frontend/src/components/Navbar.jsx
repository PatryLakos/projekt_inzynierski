import { Link, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { getInitialTheme, applyTheme } from "../lib/theme";
import { useAuth } from "../features/auth/AuthContext";

export default function Navbar() {
  const [theme, setTheme] = useState("light");
  const { user, logout, isAdmin } = useAuth();
  const nav = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const itemStyle = {
    display: "block",
    width: "100%",
    textAlign: "left",
    padding: "10px 12px",
    borderRadius: 6,
    background: "transparent",
    border: "none",
    cursor: "pointer",
  };

  useEffect(() => {
    const t = getInitialTheme();
    setTheme(t);
    applyTheme(t);
  }, []);

  const toggle = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    applyTheme(next);
  };

  const onLogout = () => {
    logout();
    nav("/", { replace: true });
  };

  // close dropdown on outside click
  useEffect(() => {
    function onDocClick(e) {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    if (menuOpen) document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [menuOpen]);

  return (
    <header className="navbar">
      <div className="container navbar-inner" style={{ justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <Link to="/" className="brand">Wakacje (demo)</Link>
          <nav className="nav" style={{ display: "flex", gap: 14 }}>
            {isAdmin ? (
              <>
                <NavLink to="/admin/users">Użytkownicy</NavLink>
                <NavLink to="/admin/offers">Oferty</NavLink>
                <NavLink to="/admin/bookings">Rezerwacje</NavLink>
                <NavLink to="/admin/departures">Terminy</NavLink>
                <NavLink to="/admin/support">Wsparcie</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/" end>Strona główna</NavLink>
                <NavLink to="/search">Wyszukaj</NavLink>
                {user && (
                  <NavLink to="/favorites">Ulubione oferty</NavLink>
                )}
              </>
            )}
          </nav>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {user ? (
            <div ref={menuRef} style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
              <span className="muted">Witaj, <strong>{user.name}</strong></span>
              <button
                className="button ghost"
                onClick={() => setMenuOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Menu konta"
                title="Menu konta"
                style={{ padding: "6px 10px" }}
              >
                ⚙️
              </button>
              {menuOpen && (
                <div
                  role="menu"
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 6px)",
                    background: "var(--card-bg, #fff)",
                    color: "inherit",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
                    minWidth: 200,
                    padding: 6,
                    zIndex: 20,
                  }}
                >
                  <button
                    role="menuitem"
                    type="button"
                    className="dropdown-item"
                    onClick={() => { setMenuOpen(false); nav('/profile'); }}
                    style={itemStyle}
                  >
                    Mój profil
                  </button>
                  <button
                    role="menuitem"
                    type="button"
                    className="dropdown-item"
                    onClick={() => { setMenuOpen(false); nav('/my-bookings'); }}
                    style={itemStyle}
                  >
                    Moje rezerwacje
                  </button>
                  <div style={{ height: 1, background: "var(--border)", margin: "6px 0" }} />
                  <button
                    role="menuitem"
                    type="button"
                    className="dropdown-item"
                    onClick={() => { setMenuOpen(false); nav('/help'); }}
                    style={{ ...itemStyle, color: "crimson", fontWeight: 600 }}
                  >
                    Pomoc i FAQ
                  </button>
                  <button
                    role="menuitem"
                    type="button"
                    className="dropdown-item"
                    onClick={onLogout}
                    style={{ ...itemStyle, color: "crimson", fontWeight: 600 }}
                  >
                    Wyloguj
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="button"
              style={{ background: "var(--navbar-fg)", color: "var(--navbar-bg)" }}
            >
              Zaloguj się
            </Link>
          )}

          <button className="theme-toggle" onClick={toggle} aria-label="Przełącz motyw">
            {theme === "dark" ? "🌙" : "☀️"}
            <span>{theme === "dark" ? "Dark" : "Light"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
