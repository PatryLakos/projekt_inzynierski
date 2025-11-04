import React, { useEffect, useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getAdminOffers } from '../api/admin';

export default function AdminOffers() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/', { replace: true });
      return;
    }
    (async () => {
      try {
        const res = await getAdminOffers();
        setOffers(res.data);
      } finally {
        setLoading(false);
      }
    })();
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;
  if (loading) return <div>Ładowanie ofert...</div>;

  return (
    <div style={{ padding: 24 }}>
      <h1>Oferty wakacyjne</h1>
      <ul>
        {offers.map(o => (
          <li key={o.id}>{o.title} • {o.location} • {o.price} {o.currency}</li>
        ))}
      </ul>
    </div>
  );
}
