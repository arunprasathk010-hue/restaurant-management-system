import express from 'express';
import { getMyAssignments, updateDeliveryStatus } from '../controllers/deliveryController.js';
import { protect, checkRoles } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/assignments')
  .get(protect, checkRoles('delivery', 'admin'), getMyAssignments);

router.route('/assignments/:id/status')
  .put(protect, checkRoles('delivery', 'admin'), updateDeliveryStatus);

export default router;
