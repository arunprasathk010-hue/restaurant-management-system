import DeliveryAssignment from '../models/DeliveryAssignment.js';
import Order from '../models/Order.js';
import Notification from '../models/Notification.js';
import { notifyUser, broadcastToRole } from '../config/socket.js';

// @desc    Get delivery partner's assigned orders
// @route   GET /api/delivery/assignments
// @access  Private/Delivery
export const getMyAssignments = async (req, res) => {
  try {
    const assignments = await DeliveryAssignment.find({
      deliveryPartner: req.user._id,
      status: { $ne: 'delivered' }
    })
      .populate({
        path: 'order',
        populate: { path: 'customer', select: 'name phone' }
      })
      .sort({ createdAt: -1 });

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update delivery assignment status (picked_up, delivered)
// @route   PUT /api/delivery/assignments/:id/status
// @access  Private/Delivery
export const updateDeliveryStatus = async (req, res) => {
  const { status } = req.body; // 'picked_up' or 'delivered'

  try {
    const assignment = await DeliveryAssignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({ message: 'Delivery assignment not found' });
    }

    if (assignment.deliveryPartner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this assignment' });
    }

    assignment.status = status;
    if (status === 'delivered') {
      assignment.deliveredAt = Date.now();
    }
    await assignment.save();

    // Map and update Order status accordingly
    const order = await Order.findById(assignment.order);
    if (order) {
      if (status === 'picked_up') {
        order.status = 'out_for_delivery';
      } else if (status === 'delivered') {
        order.status = 'delivered';
        order.paymentStatus = 'completed'; // Assumed completed on delivery if COD
      }
      await order.save();

      // Create Notification for customer
      await Notification.create({
        user: order.customer,
        title: status === 'picked_up' ? 'Order Out For Delivery' : 'Order Delivered',
        message: status === 'picked_up' 
          ? `Your order #${order._id} has been picked up and is out for delivery.`
          : `Your order #${order._id} has been successfully delivered. Enjoy your meal!`,
        type: 'delivery'
      });

      // Notify customer in real-time
      notifyUser(order.customer, 'orderStatusUpdated', {
        orderId: order._id,
        status: order.status,
        paymentStatus: order.paymentStatus
      });

      // Notify admins
      const payload = { orderId: order._id, status: order.status };
      broadcastToRole('admin', 'orderUpdated', payload);
      broadcastToRole('cashier', 'orderUpdated', payload);
    }

    res.json({ message: `Delivery assignment updated to ${status}`, assignment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
