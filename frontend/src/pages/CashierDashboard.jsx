import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { ShieldAlert, DollarSign, Check, ShoppingBag, CreditCard } from 'lucide-react';
import axios from 'axios';

const gp = {
  background: 'rgba(255,255,255,0.45)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(150,143,131,0.22)',
  boxShadow: '0 8px 24px rgba(31,24,12,0.07)',
};

const CashierDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user?.token}` } };
      const { data } = await axios.get(`${backendUrl}/api/orders`, config);
      setOrders(data.filter(o => o.paymentStatus === 'pending'));
    } catch (err) {
      setError('Failed to fetch pending payment order queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'cashier' || user?.role === 'admin') fetchOrders();
  }, [user]);

  const handleApprovePayment = async (orderId) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`${backendUrl}/api/orders/${orderId}/status`, { paymentStatus: 'completed' }, config);
      fetchOrders();
    } catch (err) {
      alert('Error updating payment approval');
    }
  };

  if (user?.role !== 'cashier' && user?.role !== 'admin') {
    return (
      <div className="min-h-screen pt-24 px-6 flex flex-col items-center justify-center text-center" style={{ background: '#E8E5DF' }}>
        <ShieldAlert className="w-12 h-12 mb-3" style={{ color: '#9B2B2B' }} />
        <p className="font-bold text-lg" style={{ color: '#1F1F1F' }}>Access Denied</p>
        <p className="text-sm mt-1" style={{ color: '#4A4A4A' }}>This terminal is reserved for Cashiers.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center gap-3" style={{ background: '#E8E5DF' }}>
        <div className="spinner" />
        <span className="text-sm font-medium" style={{ color: '#4A4A4A' }}>Loading billing terminal...</span>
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

      {/* Header */}
      <div
        className="mb-10 pb-5 relative z-10"
        style={{ borderBottom: '1px solid rgba(150,143,131,0.22)' }}
      >
        <span className="text-xs font-bold uppercase tracking-[0.20em] mb-2 block" style={{ color: '#6B6560' }}>
          Billing & Accounts
        </span>
        <h1 className="font-black mb-1" style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#1F1F1F', letterSpacing: '-0.03em' }}>
          Cashier Terminal
        </h1>
        <p className="text-sm" style={{ color: '#4A4A4A' }}>
          Approve pending payments, calculate ledger bills, and settle restaurant orders.
        </p>
      </div>

      <div className="max-w-4xl mx-auto space-y-5 relative z-10">

        {/* Queue Header */}
        <div
          className="flex items-center justify-between p-4 rounded-2xl"
          style={{
            background: 'rgba(255,255,255,0.50)',
            border: '1px solid rgba(150,143,131,0.22)',
          }}
        >
          <span className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: '#1F1F1F' }}>
            Awaiting Settlement Queue
          </span>
          <span
            className="text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg"
            style={{ background: '#1F1F1F', color: '#FFFFFF' }}
          >
            {orders.length} Orders Pending
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-3xl py-20 text-center" style={gp}>
            <Check className="w-10 h-10 mx-auto mb-3" style={{ color: '#3D5A30' }} />
            <p className="text-sm font-medium" style={{ color: '#1F1F1F' }}>All balances settled.</p>
            <p className="text-xs mt-1" style={{ color: '#6B6560' }}>No pending payments in the cashier queue.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <div
                key={order._id}
                className="rounded-2xl p-6 flex flex-wrap justify-between items-center gap-5 transition-all duration-300"
                style={gp}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 20px 48px rgba(31,24,12,0.11)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(31,24,12,0.07)';
                }}
              >
                {/* Order Details */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold font-mono uppercase tracking-wider" style={{ color: '#1F1F1F' }}>
                      #{order._id.substring(18).toUpperCase()}
                    </span>
                    <span
                      className="px-2.5 py-0.5 rounded-lg text-[9px] font-bold uppercase"
                      style={{
                        background: order.paymentMethod === 'cod'
                          ? 'rgba(164,154,135,0.22)' : 'rgba(165,165,141,0.18)',
                        color: '#4A4A4A',
                        border: '1px solid rgba(150,143,131,0.25)',
                      }}
                    >
                      {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod?.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs font-medium" style={{ color: '#4A4A4A' }}>
                    Customer: {order.customer?.name} ({order.customer?.phone || '—'})
                  </p>
                  <span className="text-[10px] font-medium block" style={{ color: '#6B6560' }}>
                    {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>

                {/* Amount */}
                <div>
                  <span className="text-[10px] block uppercase tracking-wider font-semibold mb-0.5" style={{ color: '#6B6560' }}>
                    Balance Due
                  </span>
                  <span className="text-2xl font-black" style={{ color: '#1F1F1F', letterSpacing: '-0.03em' }}>
                    ₹{order.finalAmount}
                  </span>
                </div>

                {/* Settle Button */}
                <button
                  onClick={() => handleApprovePayment(order._id)}
                  className="px-5 py-3 rounded-xl text-xs font-bold flex items-center gap-2 transition-all duration-250 text-white"
                  style={{ background: '#1F1F1F', boxShadow: '0 4px 16px rgba(31,31,31,0.20)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#363636'; e.currentTarget.style.transform = 'scale(1.02)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#1F1F1F'; e.currentTarget.style.transform = 'none'; }}
                >
                  <DollarSign size={14} /> Settle Account
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CashierDashboard;
