import React from 'react';
import { useParams } from 'react-router-dom';
import Header from '../components/Header';
import hotelImage from '../images/hotel.jpg';

function OfferDetailsPage() {
  const { id } = useParams();

  const hotel = {
    name: 'Hotel Blue Lagoon, Grecja',
    location: 'Grecja, Rodos',
    rating: 4.7,
    stars: 5,
    image: hotelImage,
    description: `Luksusowy kompleks hotelowy położony tuż przy plaży. Idealny dla rodzin i par. Goście mają dostęp do basenów, SPA, restauracji oraz animacji.`,
    price: 7892.91
  };

  return (
    <main style={{ fontFamily: 'Segoe UI, sans-serif' }}>
      <Header />

      {/* Sekcja: zdjęcie + panel rezerwacyjny */}
      <section style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'flex-start',
        gap: '2rem',
        maxWidth: '1200px',
        margin: '2rem auto'
      }}>
        {/* Zdjęcie hotelu */}
        <div style={{ flex: '2', minWidth: '300px' }}>
          <img
            src={hotel.image}
            alt={hotel.name}
            style={{
              width: '100%',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
          />
          {/* Tytuł i dane hotelu */}
          <div style={{ marginTop: '1rem', paddingLeft: '0.5rem' }}>
            <h1 style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>{hotel.name}</h1>
            <p style={{ margin: 0 }}>{'★'.repeat(hotel.stars)} ({hotel.rating}/5)</p>
            <p style={{ margin: 0, color: '#666' }}>{hotel.location}</p>
          </div>
        </div>

        {/* Panel rezerwacji */}
        <aside style={{
          flex: '1',
          minWidth: '280px',
          backgroundColor: '#f9f9f9',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
          height: 'fit-content'
        }}>
          <h3 style={{ marginBottom: '1rem' }}>Cena od</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00bfa6' }}>
            {hotel.price.toLocaleString('pl-PL')} zł/os
          </p>
          <hr style={{ margin: '1rem 0' }} />
          <p><strong>Termin:</strong> 15.06.2025 – 22.06.2025</p>
          <p><strong>Liczba osób:</strong> 2 dorosłych</p>
          <p><strong>Wyżywienie:</strong> All Inclusive</p>
          <button style={{
            marginTop: '1.5rem',
            width: '100%',
            padding: '0.75rem',
            backgroundColor: '#00bfa6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1rem',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}>
            Wybierz pokój
          </button>
        </aside>
      </section>

      {/* Sekcja: opis i udogodnienia */}
      <section style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 1rem' }}>
        <h2>Opis hotelu</h2>
        <p style={{ lineHeight: '1.6' }}>{hotel.description}</p>

        <h3 style={{ marginTop: '2rem' }}>Udogodnienia</h3>
        <ul style={{ listStyleType: 'circle', paddingLeft: '1.5rem', lineHeight: '1.6' }}>
          <li>Basen odkryty</li>
          <li>SPA i wellness</li>
          <li>Bezpłatne Wi-Fi</li>
          <li>Restauracje i bary</li>
          <li>Animacje dla dzieci</li>
        </ul>
      </section>
    </main>
  );
}

export default OfferDetailsPage;
