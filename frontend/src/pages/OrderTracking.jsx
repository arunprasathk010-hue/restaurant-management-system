import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useSocket } from '../context/SocketContext.jsx';
import { Clock, ShieldAlert, Sparkles, CheckCircle2, Navigation, ShoppingBag, ChefHat } from 'lucide-react';
import axios from 'axios';

const gp = {
  background: 'rgba(255,255,255,0.45)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(150,143,131,0.22)',
  boxShadow: '0 8px 24px rgba(31,24,12,0.07)',
};

const OrderTracking = () => {
  const { id } = useParams();
  const socket = useSocket();
  const { user } = useSelector((state) => state.auth);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const statusWorkflow = [
    { key: 'placed',           label: 'Order Placed',       desc: 'Awaiting kitchen confirmation',    icon: <ShoppingBag className="w-5 h-5" /> },
    { key: 'accepted',         label: 'Accepted',            desc: 'Gourmet ingredients queued',       icon: <CheckCircle2 className="w-5 h-5" /> },
    { key: 'preparing',        label: 'Preparing',           desc: 'Chefs are cooking your meal',      icon: <ChefHat className="w-5 h-5" /> },
    { key: 'ready',            label: 'Ready',               desc: 'Served or packed for dispatch',    icon: <Sparkles className="w-5 h-5" /> },
    { key: 'out_for_delivery', label: 'Out For Delivery',    desc: 'Rider en route to you',            icon: <Navigation className="w-5 h-5" /> },
    { key: 'delivered',        label: 'Delivered',           desc: 'Enjoy your meal!',                 icon: <CheckCircle2 className="w-5 h-5" /> },
  ];

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
        const config = { headers: { Authorization: `Bearer ${user?.token}` } };
        const { data } = await axios.get(`${backendUrl}/api/orders/${id}`, config);
        setOrder(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch order information.');
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchOrder();
  }, [id, user]);

  useEffect(() => {
    if (!socket) return;
    const handleStatusUpdate = (data) => {
      if (data.orderId === id) {
        setOrder(prev => prev ? { ...prev, status: data.status, paymentStatus: data.paymentStatus } : null);
      }
    };
    socket.on('orderStatusUpdated', handleStatusUpdate);
    return () => socket.off('orderStatusUpdated', handleStatusUpdate);
  }, [socket, id]);

  const activeIndex = order ? statusWorkflow.map(w => w.key).indexOf(order.status) : 0;

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center gap-3" style={{ background: '#E8E5DF' }}>
        <div className="spinner" />
        <span className="text-sm font-medium" style={{ color: '#4A4A4A' }}>Loading Tracker...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pt-24 px-6 flex flex-col items-center justify-center text-center" style={{ background: '#E8E5DF' }}>
        <ShieldAlert className="w-12 h-12 mb-3" style={{ color: '#9B2B2B' }} />
        <p className="font-bold text-lg" style={{ color: '#1F1F1F' }}>{error}</p>
        <Link
          to="/"
          className="mt-4 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
          style={{ background: '#1F1F1F' }}
        >
          Go Home
        </Link>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pt-24 pb-16 px-6 md:px-12 overflow-hidden" style={{ background: '#E8E5DF' }}>
      {/* Ambient blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div style={{ position: 'absolute', width: '420px', height: '420px', background: 'radial-gradient(circle, rgba(164,154,135,0.20) 0%, transparent 70%)', top: '-60px', right: '-60px', borderRadius: '50%', filter: 'blur(55px)' }} />
        <div style={{ position: 'absolute', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(165,165,141,0.14) 0%, transparent 70%)', bottom: '10%', left: '-40px', borderRadius: '50%', filter: 'blur(45px)' }} />
      </div>

      <div className="max-w-3xl mx-auto space-y-6 relative z-10">

        {/* Page Title */}
        <div className="pb-4" style={{ borderBottom: '1px solid rgba(150,143,131,0.22)' }}>
          <span className="text-xs font-bold uppercase tracking-[0.20em] mb-2 block" style={{ color: '#6B6560' }}>
            Live Dispatch Tracker
          </span>
          <h1 className="font-black" style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#1F1F1F', letterSpacing: '-0.03em' }}>
            Order Tracking
          </h1>
        </div>

        {/* Banner Details */}
        <div className="rounded-3xl p-6 flex flex-wrap justify-between items-center gap-5" style={gp}>
          {[
            { label: 'Order Reference', value: `#${order._id.substring(12).toUpperCase()}`, mono: true },
            { label: 'Service Option', value: order.orderType.replace('_', ' '), capitalize: true },
            ...(order.orderType === 'dine_in' ? [{ label: 'Table Assigned', value: `Table #${order.tableNumber}` }] : []),
            { label: 'Amount Billed', value: `₹${order.finalAmount}` },
          ].map(item => (
            <div key={item.label}>
              <span className="text-[10px] block uppercase tracking-wider font-semibold" style={{ color: '#6B6560' }}>{item.label}</span>
              <span
                className={`text-sm font-bold ${item.capitalize ? 'capitalize' : ''}`}
                style={{ color: '#1F1F1F', fontFamily: item.mono ? 'monospace' : 'inherit' }}
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>

        {/* Live Timeline */}
        <div className="rounded-3xl p-6 md:p-8 space-y-8" style={gp}>
          <div className="flex items-center justify-between pb-4" style={{ borderBottom: '1px solid rgba(150,143,131,0.18)' }}>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: '#1F1F1F' }}>
              Live Progress Pipeline
            </h3>
            <div
              className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full"
              style={{ background: 'rgba(101,119,93,0.14)', color: '#3D5A30', border: '1px solid rgba(101,119,93,0.22)' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 animate-ping" />
              Sync Connected
            </div>
          </div>

          {/* Step Indicators */}
          <div className="relative pl-8 md:pl-0 flex flex-col md:flex-row justify-between gap-8 md:gap-4 md:items-center">
            {/* Horizontal line (desktop) */}
            <div
              className="hidden md:block absolute left-5 right-5 top-5 h-[1px]"
              style={{ background: 'rgba(150,143,131,0.25)' }}
            />

            {statusWorkflow.map((step, idx) => {
              if (order.orderType !== 'delivery' && step.key === 'out_for_delivery') return null;
              const isCompleted = idx < activeIndex;
              const isActive = idx === activeIndex;

              return (
                <div key={step.key} className="flex md:flex-col items-start md:items-center gap-4 md:gap-3 flex-1 relative">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center transition-all z-10 flex-shrink-0"
                    style={{
                      background: isActive ? '#1F1F1F' : isCompleted ? 'rgba(164,154,135,0.30)' : 'rgba(255,255,255,0.50)',
                      border: isActive ? '2px solid #1F1F1F' : isCompleted ? '2px solid rgba(150,143,131,0.45)' : '1px solid rgba(150,143,131,0.25)',
                      boxShadow: isActive ? '0 6px 20px rgba(31,31,31,0.25)' : 'none',
                      transform: isActive ? 'scale(1.1)' : 'scale(1)',
                      color: isActive ? '#FFFFFF' : isCompleted ? '#4A4A4A' : '#6B6560',
                    }}
                  >
                    {React.cloneElement(step.icon, { className: 'w-4 h-4' })}
                  </div>

                  <div className="md:text-center space-y-0.5">
                    <h4
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{
                        color: isActive ? '#1F1F1F' : isCompleted ? '#4A4A4A' : '#6B6560',
                      }}
                    >
                      {step.label}
                    </h4>
                    <p
                      className="text-[10px] font-medium leading-relaxed max-w-[120px] hidden md:block mx-auto"
                      style={{ color: '#6B6560' }}
                    >
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Return Button */}
        <div className="text-center pt-2">
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold text-white transition-all"
            style={{ background: '#1F1F1F', boxShadow: '0 4px 16px rgba(31,31,31,0.20)' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#363636'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#1F1F1F'; e.currentTarget.style.transform = 'none'; }}
          >
            Return to Menu
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
