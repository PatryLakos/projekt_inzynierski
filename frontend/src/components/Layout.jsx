import { Link, Outlet } from "react-router-dom";
import Navbar, { Brand } from "./Navbar";

export default function Layout() {
  return (
    <>
      <Navbar />
      <main className="main">
        <div className="container">
          <Outlet />
        </div>
      </main>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-about">
              <Brand />
              <p>Wyszukuj, porównuj i rezerwuj wakacje w kilka minut. Sprawdzone hotele, jasne ceny, wsparcie na każdym etapie.</p>
            </div>
            <div>
              <h4>Odkrywaj</h4>
              <ul>
                <li><Link to="/search">Wszystkie oferty</Link></li>
                <li><Link to="/search?q=Grecja">Grecja</Link></li>
                <li><Link to="/search?q=Hiszpania">Hiszpania</Link></li>
                <li><Link to="/search?q=Egipt">Egipt</Link></li>
              </ul>
            </div>
            <div>
              <h4>Konto</h4>
              <ul>
                <li><Link to="/profile">Mój profil</Link></li>
                <li><Link to="/my-bookings">Moje rezerwacje</Link></li>
                <li><Link to="/favorites">Ulubione</Link></li>
              </ul>
            </div>
            <div>
              <h4>Pomoc</h4>
              <ul>
                <li><Link to="/help">Pomoc i FAQ</Link></li>
                <li><Link to="/help/mine">Moje pytania</Link></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Wakacje – projekt inżynierski</span>
            <span>Zrobione z ☀️ w React</span>
          </div>
        </div>
      </footer>
    </>
  );
}
