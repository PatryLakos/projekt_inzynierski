import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

export default function Layout() {
  return (
    <>
      <Navbar />
      <main className="main">
        <div className="container">
          <Outlet />
        </div>
      </main>
      <footer style={{ borderTop: "1px solid var(--border)", padding: "20px 0" }}>
        <div className="container">
          <small className="muted">© {new Date().getFullYear()} Booking demo – projekt inżynierski</small>
        </div>
      </footer>
    </>
  );
}
