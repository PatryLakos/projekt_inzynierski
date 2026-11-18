import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { getInitialTheme, applyTheme } from "../lib/theme";
import { useAuth } from "../features/auth/AuthContext";
import {
  IconPlane, IconSun, IconMoon, IconMenu, IconClose, IconChevronDown,
  IconUser, IconBag, IconHelp, IconLogout,
} from "./Icons";

export function Brand() {
  return (
    <Link to="/" className="brand">
      <span className="brand-mark"><IconPlane /></span>
      <span>Wakacje<span className="brand-sub">.pl</span></span>
    </Link>
  );
}

export default function Navbar() {
  const [theme, setTheme] = useState("light");
  const { user, logout, isAdmin } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const t = getInitialTheme();
    setTheme(t);
    applyTheme(t);
  }, []);

  // zamknij menu mobilne po zmianie strony
  useEffect(() => { setMobileOpen(false); setMenuOpen(false); }, [location.pathname]);

  const toggle = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    applyTheme(next);
  };

  const onLogout = () => {
    setMenuOpen(false);
    logout();
    nav("/", { replace: true });
  };

  const go = (path) => { setMenuOpen(false); nav(path); };

  // zamknij dropdown po kliknięciu poza nim / Escape
  useEffect(() => {
    function onDocClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    function onKey(e) { if (e.key === "Escape") setMenuOpen(false); }
    if (menuOpen) {
      document.addEventListener("mousedown", onDocClick);
      document.addEventListener("keydown", onKey);
    }
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const initials = (user?.name || "?").trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join("");

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-left">
          <Brand />
          <nav className={`nav ${mobileOpen ? "open" : ""}`}>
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
                {user && <NavLink to="/favorites">Ulubione</NavLink>}
                {user && <NavLink to="/my-bookings">Rezerwacje</NavLink>}
                <NavLink to="/help">Pomoc</NavLink>
              </>
            )}
          </nav>
        </div>

        <div className="navbar-right">
          <button
            className="icon-button theme-toggle"
            onClick={toggle}
            aria-label={theme === "dark" ? "Włącz jasny motyw" : "Włącz ciemny motyw"}
            title={theme === "dark" ? "Jasny motyw" : "Ciemny motyw"}
          >
            {theme === "dark" ? <IconSun /> : <IconMoon />}
          </button>

          {user ? (
            <div ref={menuRef} style={{ position: "relative" }}>
              <button
                className="user-chip"
                onClick={() => setMenuOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Menu konta"
              >
                <span className="avatar">{initials}</span>
                <span className="user-name">{user.name}</span>
                <IconChevronDown className="chev" />
              </button>
              {menuOpen && (
                <div role="menu" className="menu">
                  <div className="menu-header">
                    <strong>{user.name}</strong>
                    {user.email && <span>{user.email}</span>}
                  </div>
                  <div className="menu-sep" />
                  <button role="menuitem" type="button" className="menu-item" onClick={() => go("/profile")}>
                    <IconUser className="mi-ico" width={18} height={18} /> Mój profil
                  </button>
                  {!isAdmin && (
                    <button role="menuitem" type="button" className="menu-item" onClick={() => go("/my-bookings")}>
                      <IconBag className="mi-ico" width={18} height={18} /> Moje rezerwacje
                    </button>
                  )}
                  <button role="menuitem" type="button" className="menu-item" onClick={() => go("/help")}>
                    <IconHelp className="mi-ico" width={18} height={18} /> Pomoc i FAQ
                  </button>
                  <div className="menu-sep" />
                  <button role="menuitem" type="button" className="menu-item danger" onClick={onLogout}>
                    <IconLogout className="mi-ico" width={18} height={18} /> Wyloguj
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="button sm" style={{ padding: "10px 18px", borderRadius: 999 }}>
              Zaloguj się
            </Link>
          )}

          <button
            className="icon-button nav-burger"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Menu nawigacji"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>
    </header>
  );
}
