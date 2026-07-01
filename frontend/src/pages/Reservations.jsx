import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Calendar, Users, Clock, Edit3, CheckCircle, RefreshCw, ClipboardList, Plus, QrCode, X } from 'lucide-react';
import { setTableNumber, setOrderType } from '../store/slices/cartSlice.js';
import axios from 'axios';

const gp = {
  background: 'rgba(255,255,255,0.45)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(150,143,131,0.22)',
  boxShadow: '0 8px 24px rgba(31,24,12,0.07)',
};

const inputStyle = {
  width: '100%',
  background: 'rgba(255,255,255,0.55)',
  border: '1px solid rgba(150,143,131,0.28)',
  borderRadius: '12px',
  padding: '11px 14px 11px 42px',
  color: '#1F1F1F',
  fontSize: '0.8125rem',
  fontFamily: 'inherit',
  outline: 'none',
};

const Reservations = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [date, setDate] = useState('');
  const [time, setTime] = useState('18:00');
  const [guests, setGuests] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');
  const [myBookings, setMyBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [activeQrTable, setActiveQrTable] = useState(null);

  const timeSlots = ['17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

  const fetchBookings = async () => {
    if (!user) return;
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`${backendUrl}/api/reservations/myreservations`, config);
      setMyBookings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (user) fetchBookings();
    else setFetching(false);
  }, [user]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login?redirect=reservations'); return; }
    setLoading(true);
    setError('');
    setSuccess(false);
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post(`${backendUrl}/api/reservations`, { date, time, guests: Number(guests), specialRequests }, config);
      setSuccess(true);
      setDate('');
      setSpecialRequests('');
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit reservation request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen pt-24 pb-16 px-6 md:px-12 overflow-hidden" style={{ background: '#E8E5DF' }}>
      {/* Ambient blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div style={{ position: 'absolute', width: '420px', height: '420px', background: 'radial-gradient(circle, rgba(164,154,135,0.20) 0%, transparent 70%)', top: '-60px', right: '-60px', borderRadius: '50%', filter: 'blur(55px)' }} />
        <div style={{ position: 'absolute', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(165,165,141,0.14) 0%, transparent 70%)', bottom: '10%', left: '-40px', borderRadius: '50%', filter: 'blur(45px)' }} />
      </div>

      {/* Page Title */}
      <div className="mb-10 relative z-10">
        <span className="text-xs font-bold uppercase tracking-[0.20em] mb-2 block" style={{ color: '#6B6560' }}>Seating Reservations</span>
        <h1 className="font-black mb-1" style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', color: '#1F1F1F', letterSpacing: '-0.04em' }}>Table Reservations</h1>
        <p className="text-sm" style={{ color: '#4A4A4A' }}>Schedule a premium seating experience at The Royal Grove.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">

        {/* Left: Booking Form */}
        <div className="lg:col-span-5 rounded-3xl p-6 md:p-8 space-y-5 h-fit" style={gp}>
          <h3
            className="text-sm font-bold uppercase tracking-[0.14em] flex items-center gap-2 pb-3.5"
            style={{ color: '#1F1F1F', borderBottom: '1px solid rgba(150,143,131,0.18)' }}
          >
            <Plus className="w-4 h-4" /> Book a Table
          </h3>

          {error && (
            <p className="text-xs font-semibold p-3 rounded-xl" style={{ background: 'rgba(180,60,60,0.08)', border: '1px solid rgba(180,60,60,0.20)', color: '#8B2A2A' }}>
              {error}
            </p>
          )}
          {success && (
            <div className="rounded-xl p-3.5 text-xs flex gap-2 items-center" style={{ background: 'rgba(101,119,93,0.14)', border: '1px solid rgba(101,119,93,0.22)', color: '#3D5A30' }}>
              <CheckCircle className="w-4 h-4" /> Reservation requested! Check status in history.
            </div>
          )}

          <form onSubmit={handleBooking} className="space-y-4">
            {/* Date */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.14em] block mb-2" style={{ color: '#6B6560' }}>Select Date</label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#6B6560' }} />
                <input type="date" required value={date} onChange={e => setDate(e.target.value)} style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = 'rgba(150,143,131,0.55)'; e.target.style.boxShadow = '0 0 0 3px rgba(150,143,131,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(150,143,131,0.28)'; e.target.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Guests */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.14em] block mb-2" style={{ color: '#6B6560' }}>Guests</label>
                <div className="relative">
                  <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#6B6560' }} />
                  <input type="number" min="1" max="10" required value={guests} onChange={e => setGuests(e.target.value)} style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = 'rgba(150,143,131,0.55)'; e.target.style.boxShadow = '0 0 0 3px rgba(150,143,131,0.12)'; }}
                    onBlur={e => { e.target.style.borderColor = 'rgba(150,143,131,0.28)'; e.target.style.boxShadow = 'none'; }}
                  />
                </div>
              </div>
              {/* Time */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.14em] block mb-2" style={{ color: '#6B6560' }}>Time Slot</label>
                <div className="relative">
                  <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#6B6560' }} />
                  <select value={time} onChange={e => setTime(e.target.value)} style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }}>
                    {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Special Requests */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.14em] block mb-2" style={{ color: '#6B6560' }}>Special Requests</label>
              <div className="relative">
                <Edit3 className="absolute left-3.5 top-3 w-4 h-4 pointer-events-none" style={{ color: '#6B6560' }} />
                <textarea
                  placeholder="Window seat, dietary specifications..."
                  rows="3"
                  value={specialRequests}
                  onChange={e => setSpecialRequests(e.target.value)}
                  style={{ ...inputStyle, padding: '11px 14px 11px 42px', resize: 'none' }}
                  onFocus={e => { e.target.style.borderColor = 'rgba(150,143,131,0.55)'; e.target.style.boxShadow = '0 0 0 3px rgba(150,143,131,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(150,143,131,0.28)'; e.target.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 text-white transition-all"
              style={{ background: loading ? '#4A4A4A' : '#1F1F1F', boxShadow: '0 6px 20px rgba(31,31,31,0.22)' }}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = '#363636'; e.currentTarget.style.transform = 'translateY(-1px)'; } }}
              onMouseLeave={e => { e.currentTarget.style.background = loading ? '#4A4A4A' : '#1F1F1F'; e.currentTarget.style.transform = 'none'; }}
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Confirm Reservation Request'}
            </button>
          </form>
        </div>

        {/* Right: Booking History */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl p-6 space-y-4" style={gp}>
            <h3
              className="text-sm font-bold uppercase tracking-[0.14em] flex items-center gap-2 pb-3.5"
              style={{ color: '#1F1F1F', borderBottom: '1px solid rgba(150,143,131,0.18)' }}
            >
              <ClipboardList className="w-4 h-4" /> Reservation History
            </h3>

            {!user ? (
              <div className="text-center py-14 flex flex-col items-center gap-4">
                <p className="text-sm font-medium" style={{ color: '#4A4A4A' }}>Sign in to view your reservation history.</p>
                <Link
                  to="/login?redirect=reservations"
                  className="px-5 py-2.5 rounded-xl font-bold text-xs text-white transition-all"
                  style={{ background: '#1F1F1F' }}
                >
                  Log In
                </Link>
              </div>
            ) : fetching ? (
              <div className="flex justify-center items-center py-14 gap-3">
                <div className="spinner" />
                <span className="text-sm" style={{ color: '#4A4A4A' }}>Loading reservations...</span>
              </div>
            ) : myBookings.length === 0 ? (
              <div className="text-center py-14">
                <p className="text-sm font-medium" style={{ color: '#4A4A4A' }}>No active table reservations yet.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1 scrollbar-none">
                {myBookings.map(book => (
                  <div
                    key={book._id}
                    className="p-4 rounded-2xl flex flex-wrap justify-between items-center gap-3 transition-all duration-200"
                    style={{ background: 'rgba(255,255,255,0.45)', border: '1px solid rgba(150,143,131,0.18)' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.65)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.45)'; }}
                  >
                    <div className="space-y-0.5">
                      <span className="text-sm font-bold block" style={{ color: '#1F1F1F' }}>
                        {new Date(book.date).toDateString()}
                      </span>
                      <span className="text-xs font-medium block" style={{ color: '#4A4A4A' }}>
                        {book.time} · {book.guests} guests
                      </span>
                      {book.specialRequests && (
                        <p className="text-[10px] italic" style={{ color: '#6B6560' }}>"{book.specialRequests}"</p>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span
                        className="text-[9px] font-bold uppercase px-2.5 py-1 rounded-full"
                        style={{
                          background: book.status === 'approved' ? 'rgba(101,119,93,0.16)' : book.status === 'rejected' ? 'rgba(180,60,60,0.10)' : 'rgba(164,154,135,0.18)',
                          color: book.status === 'approved' ? '#3D5A30' : book.status === 'rejected' ? '#8B2A2A' : '#4A4A4A',
                        }}
                      >
                        {book.status}
                      </span>
                      {book.status === 'approved' && (
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[10px] font-black" style={{ color: '#1F1F1F' }}>Table #{book.tableNumber || 'Assigned'}</span>
                          {book.tableNumber && (
                            <button
                              onClick={() => setActiveQrTable(book)}
                              className="text-[9px] font-bold flex items-center gap-1 px-2 py-1 rounded-lg transition-all"
                              style={{ background: 'rgba(255,255,255,0.60)', border: '1px solid rgba(150,143,131,0.25)', color: '#1F1F1F' }}
                            >
                              <QrCode className="w-3 h-3" /> Get Table QR
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* QR Modal */}
      {activeQrTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setActiveQrTable(null)} className="absolute inset-0" style={{ background: 'rgba(31,24,12,0.55)', backdropFilter: 'blur(8px)' }} />
          <div
            className="relative max-w-sm w-full rounded-3xl p-7 flex flex-col items-center text-center space-y-5"
            style={{ background: '#F0EDE7', border: '1px solid rgba(150,143,131,0.30)', boxShadow: '0 32px 80px rgba(31,24,12,0.25)' }}
          >
            <button
              onClick={() => setActiveQrTable(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-all"
              style={{ background: 'rgba(150,143,131,0.15)', border: '1px solid rgba(150,143,131,0.25)' }}
            >
              <X className="w-4 h-4" style={{ color: '#4A4A4A' }} />
            </button>

            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: '#1F1F1F' }}>
              <QrCode className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold" style={{ color: '#1F1F1F' }}>Table #{activeQrTable.tableNumber}</h3>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: '#4A4A4A' }}>
                Scan at the restaurant or activate below to order directly from this table.
              </p>
            </div>

            <div className="p-4 bg-white rounded-2xl" style={{ border: '1px solid rgba(150,143,131,0.22)' }}>
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`royal-grove-table:${activeQrTable.tableNumber}:${activeQrTable.qrToken}`)}`}
                alt={`Table ${activeQrTable.tableNumber} QR Code`}
                className="w-40 h-40 object-contain"
              />
            </div>

            <button
              onClick={() => {
                dispatch(setTableNumber(Number(activeQrTable.tableNumber)));
                dispatch(setOrderType('dine_in'));
                setActiveQrTable(null);
                navigate('/menu');
              }}
              className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all"
              style={{ background: '#1F1F1F', boxShadow: '0 4px 16px rgba(31,31,31,0.20)' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#363636'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#1F1F1F'; }}
            >
              Order from Table #{activeQrTable.tableNumber} Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reservations;
