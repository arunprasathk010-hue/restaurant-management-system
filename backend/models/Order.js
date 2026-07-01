import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 }
});

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true, min: 0 },
  gst: { type: Number, required: true, default: 0 },
  deliveryCharge: { type: Number, required: true, default: 0 },
  discount: { type: Number, required: true, default: 0 },
  finalAmount: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ['placed', 'accepted', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'placed',
    index: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending',
    index: true
  },
  paymentMethod: { type: String, required: true, default: 'cod' },
  paymentId: { type: String, default: '' },
  orderType: {
    type: String,
    enum: ['delivery', 'dine_in', 'takeaway'],
    default: 'dine_in'
  },
  tableNumber: { type: Number },
  reservationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation' },
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  }
}, {
  timestamps: true
});

const Order = mongoose.model('Order', orderSchema);
export default Order;
