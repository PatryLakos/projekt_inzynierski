import { http } from './client';

export const getAdminUsers = () => http.get('/admin/users');
export const getAdminOffers = () => http.get('/admin/offers');
export const getAdminBookings = () => http.get('/admin/bookings');