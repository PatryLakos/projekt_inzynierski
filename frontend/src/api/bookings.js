import { http } from './client';

export async function createBooking(payload) {
  // payload: { offer_id, start_date, end_date, guests, departure_id?, board?, transport?, departure_city? }
  const { data } = await http.post('/bookings', payload);
  return data;
}

export async function getMyBookings() {
  const { data } = await http.get('/bookings/mine');
  return data;
}
