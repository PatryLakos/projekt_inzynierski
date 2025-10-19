import { Router } from 'express';
import users from './users.js';
import offers from './offers.js';
import bookings from './bookings.js';

const router = Router();

router.use('/users', users);
router.use('/offers', offers);
router.use('/bookings', bookings);

export default router;
