import { http } from './client';

export const getAdminUsers = () => http.get('/admin/users');
export const getAdminOffers = () => http.get('/admin/offers');
export const getAdminBookings = () => http.get('/admin/bookings');
export const createOffer = (payload) => http.post('/offers', payload);
export const updateOffer = (id, payload) => http.put(`/admin/offers/${id}`, payload);
export const deleteOffer = (id) => http.delete(`/admin/offers/${id}`);