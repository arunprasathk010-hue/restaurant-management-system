import crypto from 'crypto';
import Reservation from '../models/Reservation.js';
import Notification from '../models/Notification.js';
import { notifyUser, broadcastToRole } from '../config/socket.js';

const generateQrToken = () => crypto.randomBytes(24).toString('hex');

// @desc    Book a table
// @route   POST /api/reservations
// @access  Private
export const bookTable = async (req, res) => {
  const { date, time, guests, specialRequests } = req.body;

  try {
    const reservation = new Reservation({
      customer: req.user._id,
      date: new Date(date),
      time,
      guests: Number(guests),
      specialRequests: specialRequests || ''
    });

    const createdReservation = await reservation.save();

    // Create Notification
    await Notification.create({
      user: req.user._id,
      title: 'Table Reservation Requested',
      message: `Reservation requested for ${guests} guests on ${date} at ${time}.`,
      type: 'reservation'
    });

    // Notify admins via socket
    broadcastToRole('admin', 'newReservation', {
      reservationId: createdReservation._id,
      customerName: req.user.name,
      date,
      time,
      guests,
      status: createdReservation.status
    });

    res.status(201).json(createdReservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user's reservations
// @route   GET /api/reservations/myreservations
// @access  Private
export const getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ customer: req.user._id }).sort({ date: -1 });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all reservations (Admin/Staff)
// @route   GET /api/reservations
// @access  Private/Staff
export const getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({})
      .sort({ date: -1 })
      .populate('customer', 'name phone email');
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update reservation status (Approve/Reject)
// @route   PUT /api/reservations/:id/status
// @access  Private/Staff
export const updateReservationStatus = async (req, res) => {
  const { status, tableNumber } = req.body;

  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    const normalizedStatus = status || reservation.status;

    if (status) {
      reservation.status = normalizedStatus;
    }
    if (tableNumber) {
      reservation.tableNumber = Number(tableNumber);
    }
    if (normalizedStatus === 'approved' && !reservation.qrToken) {
      reservation.qrToken = generateQrToken();
    }

    const updatedReservation = await reservation.save();

    // Create Customer Notification
    await Notification.create({
      user: reservation.customer,
      title: `Reservation ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: status === 'approved' 
        ? `Your table reservation for ${reservation.guests} guests on ${reservation.date.toDateString()} at ${reservation.time} has been approved. Table: ${tableNumber || 'Assigned on arrival'}`
        : `Your table reservation for ${reservation.guests} guests has been declined.`,
      type: 'reservation'
    });

    // Notify user in real-time
    notifyUser(reservation.customer, 'reservationStatusUpdated', {
      reservationId: reservation._id,
      status: reservation.status,
      tableNumber: reservation.tableNumber
    });

    // Notify role channels
    broadcastToRole('admin', 'reservationUpdated', updatedReservation);

    res.json(updatedReservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
