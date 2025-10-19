import { Router } from 'express';
import users from './users.js';
import offers from './offers.js';

const router = Router();

router.use('/users', users);
router.use('/offers', offers);

export default router;
