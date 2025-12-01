import { Router } from 'express';
import users from './users.js';
import offers from './offers.js';
import bookings from './bookings.js';
import adminRoutes from './admin.js';
import reviewsRoutes from './reviews.js';
import supportRoutes from './support.js';

const router = Router();

router.use('/users', users);
router.use('/offers', offers);
router.use('/bookings', bookings);
router.use('/admin', adminRoutes);
router.use('/', reviewsRoutes);
router.use('/support', supportRoutes);

export default router;
