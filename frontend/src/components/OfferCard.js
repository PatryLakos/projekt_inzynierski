import React from 'react';
import { Link } from 'react-router-dom';

function OfferCard({ id, title, price, image, rating, stars = 4, board = "All Inclusive" }) {
  return (
    <div style={{
      display: 'flex',
      border: '1px solid #ddd',
      borderRadius: '10px',
      overflow: 'hidden',
      marginBottom: '1.5rem',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
    }}>
      <img
        src={image}
        alt={title}
        style={{ width: '220px', height: 'auto', objectFit: 'cover' }}
      />
      <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ marginBottom: '0.5rem' }}>{title}</h3>
          <p>{'★'.repeat(stars)} ({rating}/5)</p>
          <p>Wyżywienie: {board}</p>
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '1rem'
        }}>
          <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#0077cc' }}>
            {price} PLN
          </p>
          <Link
            to={`/offer/${id}`}
            style={{
              backgroundColor: '#0077cc',
              color: 'white',
              padding: '0.5rem 1rem',
              borderRadius: '5px',
              textDecoration: 'none'
            }}
          >
            Zobacz ofertę
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OfferCard;
