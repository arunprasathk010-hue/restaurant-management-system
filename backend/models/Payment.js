import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  paymentId: { type: String, required: true },
  signature: { type: String },
  status: { type: String, required: true }, // e.g. "captured", "failed"
  amount: { type: Number, required: true },
  method: { type: String, required: true } // e.g. "upi", "card", etc.
}, {
  timestamps: true
});

const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;
