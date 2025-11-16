import { http } from './client';

export async function searchOffers({ q = "" }) {
  const { data } = await http.get('/offers');
  const t = q.trim().toLowerCase();
  return data.filter(
    (o) => !t || o.title?.toLowerCase().includes(t) || o.location?.toLowerCase().includes(t)
  );
}

export async function getOffer(id) {
  const { data } = await http.get(`/offers/${id}`);
  return data;
}

export async function getOfferReviews(offerId) {
  const { data } = await http.get(`/offers/${offerId}/reviews`);
  return data;
}

export async function addOfferReview(offerId, { rating, text }) {
  // Ensure auth header is present even if defaults were lost
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
  const { data } = await http.post(
    `/offers/${offerId}/reviews`,
    { rating, text },
    token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
  );
  return data;
}

export async function deleteReview(reviewId) {
  await http.delete(`/reviews/${reviewId}`);
  return true;
}

export async function getOfferDepartures(offerId, params = {}) {
  const { from, to, origin, transport } = params;
  const query = new URLSearchParams();
  if (from) query.set('from', from);
  if (to) query.set('to', to);
  if (origin) query.set('origin', origin);
  if (transport) query.set('transport', transport);
  const qs = query.toString();
  const { data } = await http.get(`/offers/${offerId}/departures${qs ? `?${qs}` : ''}`);
  return Array.isArray(data) ? data : [];
}
