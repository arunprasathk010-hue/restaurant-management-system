import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import Notification from '../models/Notification.js';
import { createRazorpayOrder, verifyPaymentSignature } from '../config/razorpay.js';
import { notifyUser, broadcastToRole } from '../config/socket.js';

// @desc    Initiate payment order
// @route   POST /api/payments/checkout
// @access  Private
export const checkoutOrder = async (req, res) => {
  const { orderId } = req.body;

  try {
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to pay for this order' });
    }

    const amountInPaise = Math.round(order.finalAmount * 100);
    const razorpayOrder = await createRazorpayOrder(amountInPaise, order._id.toString());

    res.json({
      orderId: order._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      isMock: razorpayOrder.isMock || false
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify payment signature
// @route   POST /api/payments/verify
// @access  Private
export const verifyPayment = async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentMethod } = req.body;

  try {
    const isVerified = verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);

    if (!isVerified) {
      return res.status(400).json({ message: 'Payment verification failed: Signature mismatch' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.paymentStatus = 'completed';
    order.paymentId = razorpayPaymentId;
    await order.save();

    // Create payment entry
    const payment = new Payment({
      order: order._id,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature || 'mock_sig',
      status: 'captured',
      amount: order.finalAmount,
      method: paymentMethod || 'upi'
    });
    await payment.save();

    // Create notification
    await Notification.create({
      user: order.customer,
      title: 'Payment Successful',
      message: `Your payment of Rs. ${order.finalAmount} for Order #${order._id} was verified.`,
      type: 'order'
    });

    // Notify user via sockets
    notifyUser(order.customer, 'paymentCompleted', {
      orderId: order._id,
      paymentStatus: 'completed'
    });

    // Notify admins
    broadcastToRole('admin', 'orderPaymentUpdated', {
      orderId: order._id,
      paymentStatus: 'completed'
    });

    res.json({ message: 'Payment verified and captured successfully', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
