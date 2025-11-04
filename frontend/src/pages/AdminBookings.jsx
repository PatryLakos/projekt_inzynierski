import React, { useEffect, useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getAdminBookings } from '../api/admin';

export default function AdminBookings() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/', { replace: true });
      return;
    }
    (async () => {
      try {
        const res = await getAdminBookings();
        setBookings(res.data);
      } finally {
        setLoading(false);
      }
    })();
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;
  if (loading) return <div>Ładowanie rezerwacji...</div>;

  return (
    <div style={{ padding: 24 }}>
      <h1>Rezerwacje użytkowników</h1>
      <ul>
        {bookings.map(b => (
          <li key={b.id}>#{b.id} • {b.offer_title} • {b.user_email} • {b.status} • {b.total_price}</li>
        ))}
      </ul>
    </div>
  );
}
