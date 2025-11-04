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
