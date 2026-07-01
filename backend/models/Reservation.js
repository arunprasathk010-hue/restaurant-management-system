import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: Date, required: true },
  time: { type: String, required: true }, // e.g. "19:00"
  guests: { type: Number, required: true, min: 1 },
  tableNumber: { type: Number },
  qrToken: { type: String, unique: true, sparse: true, index: true },
  specialRequests: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    index: true
  }
}, {
  timestamps: true
});

const Reservation = mongoose.model('Reservation', reservationSchema);
export default Reservation;
