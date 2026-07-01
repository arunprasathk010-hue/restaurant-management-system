import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useSocket } from '../context/SocketContext.jsx';
import { ShieldAlert, MapPin, Phone, CheckCircle, Navigation, Play, User } from 'lucide-react';
import axios from 'axios';

const gp = {
  background: 'rgba(255,255,255,0.45)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(150,143,131,0.22)',
  boxShadow: '0 8px 24px rgba(31,24,12,0.07)',
};

const DeliveryDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const socket = useSocket();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAssignments = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user?.token}` } };
      const { data } = await axios.get(`${backendUrl}/api/delivery/assignments`, config);
      setAssignments(data);
    } catch (err) {
      setError('Failed to fetch assigned delivery tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'delivery' || user?.role === 'admin') fetchAssignments();
  }, [user]);

  useEffect(() => {
    if (!socket) return;
    const handleNewJob = () => fetchAssignments();
    socket.on('newDeliveryJob', handleNewJob);
    return () => socket.off('newDeliveryJob', handleNewJob);
  }, [socket]);

  const handleUpdateStatus = async (id, status) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`${backendUrl}/api/delivery/assignments/${id}/status`, { status }, config);
      fetchAssignments();
    } catch (err) {
      alert('Error updating delivery status');
    }
  };

  if (user?.role !== 'delivery' && user?.role !== 'admin') {
    return (
      <div className="min-h-screen pt-24 px-6 flex flex-col items-center justify-center text-center" style={{ background: '#E8E5DF' }}>
        <ShieldAlert className="w-12 h-12 mb-3" style={{ color: '#9B2B2B' }} />
        <p className="font-bold text-lg" style={{ color: '#1F1F1F' }}>Access Denied</p>
        <p className="text-sm mt-1" style={{ color: '#4A4A4A' }}>This board is reserved for Delivery Partners.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center gap-3" style={{ background: '#E8E5DF' }}>
        <div className="spinner" />
        <span className="text-sm font-medium" style={{ color: '#4A4A4A' }}>Loading delivery assignments...</span>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pt-24 pb-16 px-6 md:px-12 overflow-hidden" style={{ background: '#E8E5DF' }}>
      {/* Ambient blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div style={{ position: 'absolute', width: '420px', height: '420px', background: 'radial-gradient(circle, rgba(164,154,135,0.20) 0%, transparent 70%)', top: '-60px', right: '-60px', borderRadius: '50%', filter: 'blur(55px)' }} />
        <div style={{ position: 'absolute', width: '320px', height: '320px', background: 'radial-gradient(circle, rgba(165,165,141,0.14) 0%, transparent 70%)', bottom: '10%', left: '-40px', borderRadius: '50%', filter: 'blur(45px)' }} />
      </div>

      {/* Header */}
      <div className="mb-10 pb-5 relative z-10" style={{ borderBottom: '1px solid rgba(150,143,131,0.22)' }}>
        <span className="text-xs font-bold uppercase tracking-[0.20em] mb-2 block" style={{ color: '#6B6560' }}>
          Logistics Management
        </span>
        <h1 className="font-black mb-1" style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#1F1F1F', letterSpacing: '-0.03em' }}>
          Delivery Board
        </h1>
        <p className="text-sm" style={{ color: '#4A4A4A' }}>
          Route directions, customer contacts, and dispatch drop-off validations.
        </p>
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {assignments.length === 0 ? (
          <div className="rounded-3xl p-16 text-center max-w-xl mx-auto flex flex-col items-center justify-center space-y-4" style={gp}>
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.60)', border: '1px solid rgba(150,143,131,0.25)' }}
            >
              <CheckCircle className="w-7 h-7" style={{ color: '#3D5A30' }} />
            </div>
            <div>
              <h3 className="font-bold text-lg" style={{ color: '#1F1F1F' }}>All Tasks Cleared</h3>
              <p className="text-xs mt-1" style={{ color: '#6B6560' }}>No active delivery assignments allocated to your terminal.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {assignments.map(job => (
              <div
                key={job._id}
                className="rounded-3xl p-6 flex flex-col justify-between gap-5 transition-all duration-300"
                style={{ ...gp, borderTop: '2px solid #A49A87' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 48px rgba(31,24,12,0.11)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(31,24,12,0.07)'; }}
              >
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex justify-between items-center pb-3.5" style={{ borderBottom: '1px solid rgba(150,143,131,0.18)' }}>
                    <div>
                      <span className="text-[10px] block font-semibold uppercase tracking-wider" style={{ color: '#6B6560' }}>Order Reference</span>
                      <span className="text-xs font-bold font-mono uppercase" style={{ color: '#1F1F1F' }}>
                        #{job.order?._id.substring(18).toUpperCase()}
                      </span>
                    </div>
                    <span
                      className="text-[9px] font-bold uppercase px-2.5 py-1 rounded-lg"
                      style={{
                        background: job.status === 'picked_up' ? 'rgba(165,165,141,0.25)' : 'rgba(164,154,135,0.18)',
                        color: job.status === 'picked_up' ? '#3D5A30' : '#4A4A4A',
                      }}
                    >
                      {job.status === 'assigned' ? 'Awaiting Dispatch' : 'In Transit'}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="space-y-3">
                    <div className="flex gap-3 items-start text-xs p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.45)', border: '1px solid rgba(150,143,131,0.18)' }}>
                      <User className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#6B6560' }} />
                      <div className="min-w-0">
                        <span className="font-bold block text-xs" style={{ color: '#1F1F1F' }}>{job.order?.customer?.name}</span>
                        <span className="flex items-center gap-1 mt-0.5 text-[10px]" style={{ color: '#4A4A4A' }}>
                          <Phone className="w-3 h-3" /> {job.order?.customer?.phone || '—'}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-3 items-start text-xs p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.45)', border: '1px solid rgba(150,143,131,0.18)' }}>
                      <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#A49A87' }} />
                      <div className="min-w-0">
                        <span className="font-semibold block text-[9px] uppercase mb-0.5" style={{ color: '#6B6560' }}>Drop Address</span>
                        <span className="block leading-relaxed font-medium" style={{ color: '#1F1F1F' }}>
                          {job.order?.shippingAddress?.street}, {job.order?.shippingAddress?.city}, {job.order?.shippingAddress?.zipCode}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stone Path Route Diagram */}
                  <div
                    className="rounded-2xl p-5 flex flex-col gap-2 relative overflow-hidden"
                    style={{ background: 'rgba(255,255,255,0.35)', border: '1px solid rgba(150,143,131,0.18)' }}
                  >
                    <div className="flex items-center gap-3 relative z-10 w-full justify-center">
                      {/* Kitchen */}
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'rgba(164,154,135,0.25)', border: '1px solid rgba(150,143,131,0.30)' }}>
                          <MapPin className="w-4 h-4" style={{ color: '#4A4A4A' }} />
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: '#6B6560' }}>Kitchen</span>
                      </div>

                      <div className="h-[1px] flex-1" style={{ borderBottom: '2px dashed rgba(150,143,131,0.35)' }} />

                      {/* Rider */}
                      <div className="flex flex-col items-center gap-1.5">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center transition-all"
                          style={{
                            background: job.status === 'picked_up' ? '#1F1F1F' : 'rgba(255,255,255,0.55)',
                            border: `1px solid ${job.status === 'picked_up' ? '#1F1F1F' : 'rgba(150,143,131,0.30)'}`,
                            boxShadow: job.status === 'picked_up' ? '0 4px 16px rgba(31,31,31,0.25)' : 'none',
                          }}
                        >
                          <Navigation className="w-4 h-4" style={{ color: job.status === 'picked_up' ? '#FFFFFF' : '#4A4A4A' }} />
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: '#6B6560' }}>Transit</span>
                      </div>

                      <div className="h-[1px] flex-1" style={{ borderBottom: '2px dashed rgba(150,143,131,0.20)' }} />

                      {/* Drop */}
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'rgba(101,119,93,0.12)', border: '1px solid rgba(101,119,93,0.22)' }}>
                          <CheckCircle className="w-4 h-4" style={{ color: '#3D5A30' }} />
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: '#6B6560' }}>Drop</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                {job.status === 'assigned' ? (
                  <button
                    onClick={() => handleUpdateStatus(job._id, 'picked_up')}
                    className="w-full py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all text-white"
                    style={{ background: '#1F1F1F', boxShadow: '0 4px 16px rgba(31,31,31,0.20)' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#363636'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#1F1F1F'; e.currentTarget.style.transform = 'none'; }}
                  >
                    <Play size={13} /> Confirm Parcel Pickup
                  </button>
                ) : (
                  <button
                    onClick={() => handleUpdateStatus(job._id, 'delivered')}
                    className="w-full py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all text-white"
                    style={{ background: '#1F1F1F', boxShadow: '0 4px 16px rgba(31,31,31,0.20)' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#363636'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#1F1F1F'; e.currentTarget.style.transform = 'none'; }}
                  >
                    <CheckCircle size={13} /> Complete Delivery Drop
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryDashboard;
