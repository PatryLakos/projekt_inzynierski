import { http } from './client';

export const getAdminUsers = () => http.get('/admin/users');
export const getAdminOffers = () => http.get('/admin/offers');
export const getAdminBookings = () => http.get('/admin/bookings');
export const createOffer = (payload) => http.post('/offers', payload);
export const updateOffer = (id, payload) => http.put(`/admin/offers/${id}`, payload);
export const deleteOffer = (id) => http.delete(`/admin/offers/${id}`);
export const updateUserRole = (id, role) => http.patch(`/admin/users/${id}/role`, { role });
export const deleteUser = (id) => http.delete(`/admin/users/${id}`);

// --- Departures (terminy) admin ---
export const getOfferDepartures = (offerId) => http.get(`/admin/offers/${offerId}/departures`);
export const createOfferDeparture = (offerId, payload) => http.post(`/admin/offers/${offerId}/departures`, payload);
export const updateDeparture = (id, payload) => http.put(`/admin/departures/${id}`, payload);
export const deleteDeparture = (id) => http.delete(`/admin/departures/${id}`);