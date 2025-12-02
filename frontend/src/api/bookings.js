import { http } from './client';

export async function createBooking(payload) {
  // payload: { offer_id, start_date, end_date, guests, departure_id?, board?, transport?, departure_city? }
  const travellers = Array.isArray(payload.travellers)
    ? payload.travellers.map(t => ({
        first_name: t.first_name?.trim(),
        last_name: t.last_name?.trim(),
        email: t.email?.trim(),
        phone: t.phone?.trim()
      }))
    : [];

  // NEW: normalize billing address (supports payload.billing_address or payload.address)
  const baRaw = payload.billing_address || payload.address;
  const billing_address = baRaw
    ? {
        first_name: (baRaw.first_name ?? baRaw.firstName)?.trim(),
        last_name: (baRaw.last_name ?? baRaw.lastName)?.trim(),
        street: baRaw.street?.trim(),
        postal_code: (baRaw.postal_code ?? baRaw.zip)?.trim(),
        city: baRaw.city?.trim(),
        country: baRaw.country?.trim(),
        notes: baRaw.notes?.trim() || null
      }
    : undefined;

  try {
    const res = await http.post('/bookings', { ...payload, travellers, billing_address });
    const version = res.headers?.['x-bookings-route-version'];
    if (version) console.debug('[Bookings route version]', version); // NEW
    return res.data;
  } catch (e) {
    // NEW: rethrow with backend message
    throw e;
  }
}

export async function getMyBookings() {
  const { data } = await http.get('/bookings/mine');
  return data;
}

export async function cancelMyBooking(id) {
  const { data } = await http.patch(`/bookings/${id}/cancel`);
  return data;
}
