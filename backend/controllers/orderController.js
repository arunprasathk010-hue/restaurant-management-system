import Order from '../models/Order.js';
import Food from '../models/Food.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import DeliveryAssignment from '../models/DeliveryAssignment.js';
import { notifyUser, broadcastToRole } from '../config/socket.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res) => {
  const {
    items,
    paymentMethod,
    orderType,
    tableNumber,
    shippingAddress,
    couponCode,
    redeemLoyalty
  } = req.body;

  try {
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No items in the order' });
    }

    // Verify prices and fetch details from DB
    let totalAmount = 0;
    const validatedItems = [];

    for (const item of items) {
      const foodItem = await Food.findById(item.food);
      if (!foodItem) {
        return res.status(404).json({ message: `Food item ${item.food} not found` });
      }
      if (!foodItem.availability) {
        return res.status(400).json({ message: `${foodItem.name} is currently out of stock` });
      }
      
      const itemTotal = foodItem.price * item.quantity;
      totalAmount += itemTotal;

      validatedItems.push({
        food: foodItem._id,
        name: foodItem.name,
        price: foodItem.price,
        quantity: item.quantity
      });
    }

    // GST: 5% of subtotal
    const gst = Math.round(totalAmount * 0.05 * 100) / 100;
    
    // Delivery charge (if type is delivery and subtotal < 500)
    let deliveryCharge = 0;
    if (orderType === 'delivery') {
      deliveryCharge = totalAmount < 500 ? 40 : 0;
    }

    // Coupon Engine validation
    let discount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), active: true });
      if (coupon && coupon.expiryDate > new Date() && totalAmount >= coupon.minPurchase) {
        if (coupon.discountType === 'percentage') {
          discount = Math.round((totalAmount * (coupon.discountValue / 100)) * 100) / 100;
        } else {
          discount = coupon.discountValue;
        }
      }
    }

    // Loyalty points redemption (1 point = 1 INR discount)
    const user = await User.findById(req.user._id);
    let loyaltyDiscount = 0;
    if (redeemLoyalty && user && user.loyaltyPoints > 0) {
      const maxRedeemable = Math.min(user.loyaltyPoints, totalAmount + gst + deliveryCharge - discount);
      loyaltyDiscount = maxRedeemable;
      user.loyaltyPoints -= maxRedeemable;
      await user.save();
    }

    const finalAmount = Math.max(0, (totalAmount + gst + deliveryCharge) - (discount + loyaltyDiscount));

    const order = new Order({
      customer: req.user._id,
      items: validatedItems,
      totalAmount,
      gst,
      deliveryCharge,
      discount: discount + loyaltyDiscount,
      finalAmount,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
      orderType,
      tableNumber: orderType === 'dine_in' ? tableNumber : undefined,
      shippingAddress: orderType === 'delivery' ? shippingAddress : undefined
    });

    const createdOrder = await order.save();

    // Reward Loyalty points (1 point per 100 RS spent on final total)
    const pointsAwarded = Math.floor(finalAmount / 100);
    if (pointsAwarded > 0 && user) {
      user.loyaltyPoints += pointsAwarded;
      await user.save();
    }

    // Create Notification in DB
    await Notification.create({
      user: req.user._id,
      title: 'New Order Received',
      message: `Order #${createdOrder._id} for Rs. ${finalAmount} has been placed.`,
      type: 'order'
    });

    // Notify Admins and Kitchen Staff in real-time
    const socketPayload = {
      orderId: createdOrder._id,
      customerName: req.user.name,
      items: validatedItems,
      finalAmount,
      orderType,
      status: createdOrder.status,
      createdAt: createdOrder.createdAt
    };
    broadcastToRole('admin', 'newOrder', socketPayload);
    broadcastToRole('kitchen', 'newOrder', socketPayload);

    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order details
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone avatar')
      .populate('items.food', 'image isVeg category preparationTime');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Authorize: Only customer who ordered, admin, kitchen, cashier, or delivery can view
    const allowedRoles = ['admin', 'kitchen', 'cashier', 'delivery'];
    if (
      order.customer._id.toString() !== req.user._id.toString() &&
      !allowedRoles.includes(req.user.role)
    ) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user's orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.food', 'image isVeg');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (Admin/Staff)
// @route   GET /api/orders
// @access  Private/Staff
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .populate('customer', 'name phone email')
      .populate('items.food', 'image isVeg');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Staff
export const updateOrderStatus = async (req, res) => {
  const { status, paymentStatus } = req.body;

  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (status) {
      order.status = status;
    }
    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
    }

    const updatedOrder = await order.save();

    // Trigger specific side effects based on status
    if (status === 'delivered') {
      const assignment = await DeliveryAssignment.findOne({ order: order._id });
      if (assignment) {
        assignment.status = 'delivered';
        assignment.deliveredAt = Date.now();
        await assignment.save();
      }
    }

    if (status === 'accepted') {
      await Notification.create({
        user: order.customer,
        title: 'Order Accepted',
        message: `Your order #${order._id} is accepted by the kitchen staff.`,
        type: 'order'
      });
    } else if (status === 'ready' && order.orderType === 'delivery') {
      // Find an online delivery partner and assign
      const deliveryPartner = await User.findOne({ role: 'delivery' });
      if (deliveryPartner) {
        await DeliveryAssignment.create({
          order: order._id,
          deliveryPartner: deliveryPartner._id,
          status: 'assigned'
        });

        // Notify delivery partner via socket
        notifyUser(deliveryPartner._id, 'newDeliveryJob', {
          orderId: order._id,
          customerAddress: order.shippingAddress,
          customerPhone: deliveryPartner.phone
        });
      }
    }

    // Notify Customer in real-time about order status change
    notifyUser(order.customer, 'orderStatusUpdated', {
      orderId: order._id,
      status: order.status,
      paymentStatus: order.paymentStatus
    });

    // Notify Admins/Cashier about state transitions
    const socketPayload = {
      orderId: updatedOrder._id,
      status: updatedOrder.status,
      paymentStatus: updatedOrder.paymentStatus,
      updatedAt: updatedOrder.updatedAt
    };
    broadcastToRole('admin', 'orderUpdated', socketPayload);
    broadcastToRole('cashier', 'orderUpdated', socketPayload);
    broadcastToRole('kitchen', 'orderUpdated', socketPayload);

    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
