import React from 'react';
import { Link } from 'react-router-dom';

function Header() {
  return (
    <header style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem 2rem',
      backgroundColor: '#fff',
      borderBottom: '1px solid #eee',
      fontFamily: 'Segoe UI, sans-serif'
    }}>
      <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#00bfa6' }}>
        WakacjeApp 🌍
      </div>
      <nav style={{ display: 'flex', gap: '2rem', fontSize: '1rem' }}>
        <Link to="/" style={navLink}>Last Minute</Link>
        <Link to="/search" style={navLink}>Oferty</Link>
        <Link to="#" style={navLink}>Kontakt</Link>
      </nav>
    </header>
  );
}

const navLink = {
  textDecoration: 'none',
  color: '#333',
  fontWeight: '500'
};

export default Header;
