import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useSocket } from '../context/SocketContext.jsx';
import { ShieldAlert, Check, Clock, Play } from 'lucide-react';
import axios from 'axios';

const gp = {
  background: 'rgba(255,255,255,0.45)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(150,143,131,0.22)',
  boxShadow: '0 8px 24px rgba(31,24,12,0.07)',
};

const columnHeader = (dotColor, label, count) => (
  <div
    className="flex items-center justify-between p-4 rounded-2xl mb-4"
    style={{ background: 'rgba(255,255,255,0.50)', border: '1px solid rgba(150,143,131,0.22)' }}
  >
    <span className="text-xs font-bold uppercase tracking-[0.14em] flex items-center gap-2" style={{ color: '#1F1F1F' }}>
      <span className="w-2 h-2 rounded-full" style={{ background: dotColor }} />
      {label}
    </span>
    <span
      className="text-[10px] font-bold px-2.5 py-1 rounded-lg"
      style={{ background: '#1F1F1F', color: '#FFFFFF' }}
    >
      {count}
    </span>
  </div>
);

const itemRow = (item) => (
  <div
    key={item.food}
    className="flex justify-between items-center p-2.5 rounded-xl"
    style={{ background: 'rgba(255,255,255,0.40)', border: '1px solid rgba(150,143,131,0.15)' }}
  >
    <span className="text-xs font-semibold" style={{ color: '#1F1F1F' }}>{item.name}</span>
    <span
      className="text-[10px] font-black px-2 py-0.5 rounded-lg"
      style={{ background: '#1F1F1F', color: '#FFFFFF' }}
    >
      ×{item.quantity}
    </span>
  </div>
);

const actionBtn = (onClick, icon, label) => (
  <button
    onClick={onClick}
    className="w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-250 text-white"
    style={{ background: '#1F1F1F', boxShadow: '0 4px 14px rgba(31,31,31,0.20)' }}
    onMouseEnter={e => { e.currentTarget.style.background = '#363636'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
    onMouseLeave={e => { e.currentTarget.style.background = '#1F1F1F'; e.currentTarget.style.transform = 'none'; }}
  >
    {icon} {label}
  </button>
);

const KitchenDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const socket = useSocket();

  const [activeOrders, setActiveOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user?.token}` } };
      const { data } = await axios.get(`${backendUrl}/api/orders`, config);
      const activeStates = ['placed', 'accepted', 'preparing', 'ready'];
      setActiveOrders(data.filter(o => activeStates.includes(o.status)));
    } catch (err) {
      setError('Failed to fetch active kitchen queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'kitchen' || user?.role === 'admin') fetchOrders();
  }, [user]);

  useEffect(() => {
    if (!socket) return;
    const handleNewOrder = (newOrder) => {
      setActiveOrders(prev => [newOrder, ...prev]);
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-84.wav');
        audio.volume = 0.4;
        audio.play();
      } catch (err) { /* silent */ }
    };
    const handleOrderUpdate = () => fetchOrders();
    socket.on('newOrder', handleNewOrder);
    socket.on('orderUpdated', handleOrderUpdate);
    return () => {
      socket.off('newOrder', handleNewOrder);
      socket.off('orderUpdated', handleOrderUpdate);
    };
  }, [socket]);

  const handleUpdateStatus = async (orderId, nextStatus) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`${backendUrl}/api/orders/${orderId}/status`, { status: nextStatus }, config);
      fetchOrders();
    } catch (err) {
      alert('Error updating order stage');
    }
  };

  if (user?.role !== 'kitchen' && user?.role !== 'admin') {
    return (
      <div className="min-h-screen pt-24 px-6 flex flex-col items-center justify-center text-center" style={{ background: '#E8E5DF' }}>
        <ShieldAlert className="w-12 h-12 mb-3" style={{ color: '#9B2B2B' }} />
        <p className="font-bold text-lg" style={{ color: '#1F1F1F' }}>Access Denied</p>
        <p className="text-sm mt-1" style={{ color: '#4A4A4A' }}>This console is reserved for Kitchen Staff.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center gap-3" style={{ background: '#E8E5DF' }}>
        <div className="spinner" />
        <span className="text-sm font-medium" style={{ color: '#4A4A4A' }}>Loading Kitchen Queue...</span>
      </div>
    );
  }

  const incoming = activeOrders.filter(o => o.status === 'placed');
  const preparing = activeOrders.filter(o => o.status === 'accepted' || o.status === 'preparing');
  const ready = activeOrders.filter(o => o.status === 'ready');

  return (
    <div className="relative min-h-screen pt-24 pb-16 px-6 md:px-12 overflow-hidden" style={{ background: '#E8E5DF' }}>
      {/* Ambient stone blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div style={{ position: 'absolute', width: '450px', height: '450px', background: 'radial-gradient(circle, rgba(164,154,135,0.20) 0%, transparent 70%)', top: '-60px', right: '-60px', borderRadius: '50%', filter: 'blur(55px)' }} />
        <div style={{ position: 'absolute', width: '350px', height: '350px', background: 'radial-gradient(circle, rgba(165,165,141,0.14) 0%, transparent 70%)', bottom: '10%', left: '-40px', borderRadius: '50%', filter: 'blur(45px)' }} />
      </div>

      {/* Header */}
      <div
        className="mb-10 pb-5 flex flex-wrap justify-between items-end gap-4 relative z-10"
        style={{ borderBottom: '1px solid rgba(150,143,131,0.22)' }}
      >
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.20em] mb-2 block" style={{ color: '#6B6560' }}>
            Culinary Operations
          </span>
          <h1 className="font-black mb-1" style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#1F1F1F', letterSpacing: '-0.03em' }}>
            Kitchen Board
          </h1>
          <p className="text-sm" style={{ color: '#4A4A4A' }}>
            Manage culinary pipelines, prepare dishes, and dispatch ready parcels.
          </p>
        </div>
        <div
          className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider"
          style={{ background: 'rgba(255,255,255,0.50)', border: '1px solid rgba(150,143,131,0.25)', color: '#1F1F1F' }}
        >
          Active Pipeline: {activeOrders.length} Dishes
        </div>
      </div>

      {/* Kanban Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start relative z-10">

        {/* Incoming */}
        <div className="space-y-3">
          {columnHeader('#6B6560', 'Incoming Queue', incoming.length)}
          <div className="space-y-4 max-h-[70vh] overflow-y-auto scrollbar-none">
            {incoming.length === 0 ? (
              <div className="rounded-2xl py-12 text-center" style={gp}>
                <span className="text-sm" style={{ color: '#6B6560' }}>No incoming orders.</span>
              </div>
            ) : (
              incoming.map(order => (
                <div key={order._id} className="rounded-2xl p-5 space-y-3" style={gp}>
                  <div className="flex justify-between items-center pb-2.5" style={{ borderBottom: '1px solid rgba(150,143,131,0.18)' }}>
                    <span className="text-xs font-bold font-mono uppercase" style={{ color: '#1F1F1F' }}>
                      #{order._id.substring(18).toUpperCase()}
                    </span>
                    <span className="text-[10px] font-medium" style={{ color: '#6B6560' }}>
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="space-y-2">{order.items.map(itemRow)}</div>
                  {actionBtn(() => handleUpdateStatus(order._id, 'accepted'), <Play size={13} />, 'Accept Order')}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Preparing */}
        <div className="space-y-3">
          {columnHeader('#A49A87', 'Preparing Desk', preparing.length)}
          <div className="space-y-4 max-h-[70vh] overflow-y-auto scrollbar-none">
            {preparing.length === 0 ? (
              <div className="rounded-2xl py-12 text-center" style={gp}>
                <span className="text-sm" style={{ color: '#6B6560' }}>Preparing desk empty.</span>
              </div>
            ) : (
              preparing.map(order => (
                <div
                  key={order._id}
                  className="rounded-2xl p-5 space-y-3"
                  style={{ ...gp, borderLeft: '3px solid #A49A87' }}
                >
                  <div className="flex justify-between items-center pb-2.5" style={{ borderBottom: '1px solid rgba(150,143,131,0.18)' }}>
                    <div>
                      <span className="text-xs font-bold font-mono block uppercase" style={{ color: '#1F1F1F' }}>
                        #{order._id.substring(18).toUpperCase()}
                      </span>
                      <span
                        className="text-[9px] font-bold uppercase tracking-wider mt-1 inline-block px-2 py-0.5 rounded-lg"
                        style={{ background: 'rgba(164,154,135,0.20)', color: '#4A4A4A' }}
                      >
                        {order.orderType.replace('_', ' ')}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold flex items-center gap-1" style={{ color: '#4A4A4A' }}>
                      <Clock size={12} /> {order.status === 'accepted' ? 'Pending Start' : 'Cooking'}
                    </span>
                  </div>
                  <div className="space-y-2">{order.items.map(itemRow)}</div>
                  {order.status === 'accepted'
                    ? actionBtn(() => handleUpdateStatus(order._id, 'preparing'), <Play size={13} />, 'Start Preparation')
                    : actionBtn(() => handleUpdateStatus(order._id, 'ready'), <Check size={13} />, 'Mark As Ready')}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Ready */}
        <div className="space-y-3">
          {columnHeader('#3D5A30', 'Ready For Dispatch', ready.length)}
          <div className="space-y-4 max-h-[70vh] overflow-y-auto scrollbar-none">
            {ready.length === 0 ? (
              <div className="rounded-2xl py-12 text-center" style={gp}>
                <span className="text-sm" style={{ color: '#6B6560' }}>No ready packages awaiting.</span>
              </div>
            ) : (
              ready.map(order => (
                <div
                  key={order._id}
                  className="rounded-2xl p-5 space-y-3"
                  style={{ ...gp, borderLeft: '3px solid #A5A58D' }}
                >
                  <div className="flex justify-between items-center pb-2.5" style={{ borderBottom: '1px solid rgba(150,143,131,0.18)' }}>
                    <div>
                      <span className="text-xs font-bold font-mono block uppercase" style={{ color: '#1F1F1F' }}>
                        #{order._id.substring(18).toUpperCase()}
                      </span>
                      <span
                        className="text-[9px] font-bold uppercase tracking-wider mt-1 inline-block px-2 py-0.5 rounded-lg"
                        style={{ background: 'rgba(165,165,141,0.22)', color: '#3D5A30' }}
                      >
                        {order.orderType.replace('_', ' ')}
                      </span>
                    </div>
                    {order.orderType === 'dine_in' && (
                      <span
                        className="text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-lg"
                        style={{ background: 'rgba(255,255,255,0.60)', color: '#1F1F1F', border: '1px solid rgba(150,143,131,0.25)' }}
                      >
                        Table #{order.tableNumber}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">{order.items.map(itemRow)}</div>
                  {order.orderType === 'dine_in' ? (
                    actionBtn(() => handleUpdateStatus(order._id, 'delivered'), <Check size={13} />, 'Serve Table')
                  ) : order.orderType === 'takeaway' ? (
                    actionBtn(() => handleUpdateStatus(order._id, 'delivered'), <Check size={13} />, 'Handover Order')
                  ) : (
                    <div className="space-y-2 w-full">
                      <div
                        className="text-[10px] text-center py-2.5 rounded-xl font-medium"
                        style={{ background: 'rgba(255,255,255,0.35)', border: '1px dashed rgba(150,143,131,0.30)', color: '#6B6560' }}
                      >
                        Awaiting delivery partner pickup...
                      </div>
                      {actionBtn(() => handleUpdateStatus(order._id, 'delivered'), <Check size={13} />, 'Mark Delivered')}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KitchenDashboard;
