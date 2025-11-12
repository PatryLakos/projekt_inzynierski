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
  const { data } = await http.post(`/offers/${offerId}/reviews`, { rating, text });
  return data;
}

export async function deleteReview(reviewId) {
  await http.delete(`/reviews/${reviewId}`);
  return true;
}
