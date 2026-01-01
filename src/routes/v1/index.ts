import express from 'express';
import authRoute from './auth.route';
import stockRoute from './stock.route';

const router = express.Router();

router.use('/auth', authRoute);
router.use('/stocks', stockRoute);

export default router;
