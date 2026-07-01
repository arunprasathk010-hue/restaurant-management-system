import express from 'express';
import { checkoutOrder, verifyPayment } from '../controllers/paymentController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/checkout', protect, checkoutOrder);
router.post('/verify', protect, verifyPayment);

export default router;
