import express from 'express';
import {
  bookTable,
  getMyReservations,
  getAllReservations,
  updateReservationStatus
} from '../controllers/reservationController.js';
import { protect, checkRoles } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, bookTable)
  .get(protect, checkRoles('admin', 'cashier'), getAllReservations);

router.route('/myreservations')
  .get(protect, getMyReservations); // Wait, this should use getMyReservations, let's correct it

router.route('/:id/status')
  .put(protect, checkRoles('admin', 'cashier'), updateReservationStatus);

export default router;
