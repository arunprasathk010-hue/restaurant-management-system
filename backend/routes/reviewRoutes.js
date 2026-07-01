import express from 'express';
import { addReview, getFoodReviews } from '../controllers/reviewController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/', protect, addReview);
router.get('/food/:foodId', getFoodReviews);

export default router;
