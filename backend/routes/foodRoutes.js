import express from 'express';
import {
  getFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood
} from '../controllers/foodController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';
import upload from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getFoods)
  .post(protect, adminOnly, upload.single('image'), createFood);

router.route('/:id')
  .get(getFoodById)
  .put(protect, adminOnly, upload.single('image'), updateFood)
  .delete(protect, adminOnly, deleteFood);

export default router;
