import { Link, NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { getInitialTheme, applyTheme } from "../lib/theme";

export default function Navbar() {
  const [theme, setTheme] = useState("light");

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

  return (
    <header className="navbar">
      <div className="container navbar-inner" style={{ justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <Link to="/" className="brand">Wakacje (demo)</Link>
          <nav className="nav" style={{ display: "flex", gap: 14 }}>
            <NavLink to="/" end>Strona główna</NavLink>
            <NavLink to="/search">Wyszukaj</NavLink>
          </nav>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Link
            to="/login"
            className="button"
            style={{ background: "var(--navbar-fg)", color: "var(--navbar-bg)" }}
          >
            Zaloguj się
          </Link>

          <button className="theme-toggle" onClick={toggle} aria-label="Przełącz motyw">
            {theme === "dark" ? "🌙" : "☀️"}
            <span>{theme === "dark" ? "Dark" : "Light"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
