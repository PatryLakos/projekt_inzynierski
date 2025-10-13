import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OfferCard from '../components/OfferCard'; // Upewnij się, że masz ten import
import hotelImage2 from '../images/hotel2.jpg';
import hotelImage3 from '../images/hotel3.jpg';
import hotelImage4 from '../images/hotel4.jpg';

function HomePage() {
  const navigate = useNavigate();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [duration, setDuration] = useState('7-8');
  const [people, setPeople] = useState(2);

  // Przykładowe oferty bestsellerowe
  const bestsellerOffers = [
    {
      id: 101,
      title: 'Hotel Blue Lagoon, Grecja',
      price: 3899,
      image: hotelImage2,
      rating: 4.7,
      stars: 5,
      board: 'All Inclusive'
    },
    {
      id: 102,
      title: 'Resort Palma Beach, Hiszpania',
      price: 3490,
      image: hotelImage3,
      rating: 4.4,
      stars: 4,
      board: 'Śniadania i obiadokolacje'
    },
    {
      id: 103,
      title: 'Villa Mare, Włochy',
      price: 3199,
      image: hotelImage4,
      rating: 4.6,
      stars: 4,
      board: 'All Inclusive'
    }
  ];

  const handleSearch = () => {
    navigate('/search');
  };

  return (
    <main style={{ fontFamily: 'Segoe UI, sans-serif' }}>
      {/* Górna nawigacja */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem 2rem',
        backgroundColor: '#fff',
        borderBottom: '1px solid #eee'
      }}>
        <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#00bfa6' }}>
          WakacjeApp 🌍
        </div>
        <nav style={{ display: 'flex', gap: '2rem', fontSize: '1rem' }}>
          <a href="#" style={navLink}>Last Minute</a>
          <a href="#" style={navLink}>Oferty</a>
          <a href="#" style={navLink}>Kontakt</a>
        </nav>
      </header>

      {/* Baner */}
      <section style={{
        backgroundImage: 'url(https://images.unsplash.com/photo-1507525428034-b723cf961d3e)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '6rem 2rem 3rem',
        color: 'white',
        textAlign: 'center'
      }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Odkryj idealne wakacje</h1>
        <p style={{ fontSize: '1.2rem' }}>Z nami znajdziesz swój raj na ziemi 🌴</p>
      </section>

      {/* Wyszukiwarka */}
      <section style={{
        backgroundColor: '#fff',
        borderRadius: '16px',
        maxWidth: '1000px',
        margin: '-3rem auto 3rem',
        padding: '2rem',
        boxShadow: '0 8px 20px rgba(0,0,0,0.1)',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        alignItems: 'center'
      }}>
        <input type="text" placeholder="Skąd?" value={from} onChange={e => setFrom(e.target.value)} style={inputStyle} />
        <input type="text" placeholder="Dokąd?" value={to} onChange={e => setTo(e.target.value)} style={inputStyle} />
        <input type="date" value={date} onChange={e => setDate(e.target.value)} style={inputStyle} />
        <select value={duration} onChange={e => setDuration(e.target.value)} style={inputStyle}>
          <option>3-4 dni</option>
          <option>5-6 dni</option>
          <option>7-8 dni</option>
          <option>9+ dni</option>
        </select>
        <input type="number" min="1" value={people} onChange={e => setPeople(e.target.value)} style={{ ...inputStyle, width: '80px' }} />
        <button onClick={handleSearch} style={buttonStyle}>Szukaj 🌞</button>
      </section>

      {/* Bestsellerowe oferty */}
      <section style={{ padding: '2rem' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '2rem', color: '#333' }}>
          🌟 Bestsellerowe oferty
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem',
          maxWidth: '1600px',
          margin: '0 auto'
        }}>
          {bestsellerOffers.map((offer) => (
            <OfferCard
              key={offer.id}
              id={offer.id}
              title={offer.title}
              price={offer.price}
              image={offer.image}
              rating={offer.rating}
              stars={offer.stars}
              board={offer.board}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

const inputStyle = {
  flex: '1',
  minWidth: '150px',
  padding: '0.75rem',
  borderRadius: '10px',
  border: '1px solid #ccc',
  fontSize: '1rem'
};

const buttonStyle = {
  backgroundColor: '#00bfa6',
  color: 'white',
  padding: '0.75rem 1.5rem',
  border: 'none',
  borderRadius: '10px',
  cursor: 'pointer',
  fontSize: '1rem',
  fontWeight: 'bold'
};

const navLink = {
  textDecoration: 'none',
  color: '#333',
  fontWeight: '500'
};

export default HomePage;
