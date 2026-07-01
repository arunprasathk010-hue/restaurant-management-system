import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Package, Clock, ChevronRight, ShoppingBag } from 'lucide-react';
import axios from 'axios';

const gp = {
  background: 'rgba(255,255,255,0.45)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(150,143,131,0.22)',
  boxShadow: '0 8px 24px rgba(31,24,12,0.07)',
};

const statusConfig = {
  placed:           { label: 'Placed',        bg: 'rgba(164,154,135,0.18)', color: '#4A4A4A' },
  accepted:         { label: 'Accepted',       bg: 'rgba(165,165,141,0.20)', color: '#3D5A30' },
  preparing:        { label: 'Preparing',      bg: 'rgba(164,154,135,0.22)', color: '#5C5043' },
  ready:            { label: 'Ready',          bg: 'rgba(101,119,93,0.18)', color: '#3D5A30' },
  out_for_delivery: { label: 'In Transit',     bg: 'rgba(165,165,141,0.22)', color: '#3D5A30' },
  delivered:        { label: 'Delivered',      bg: 'rgba(101,119,93,0.14)', color: '#3D5A30' },
  cancelled:        { label: 'Cancelled',      bg: 'rgba(180,60,60,0.10)',  color: '#9B2B2B' },
};

const OrderHistory = () => {
  const { user } = useSelector((state) => state.auth);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
        const { data } = await axios.get(`${backendUrl}/api/orders/myorders`, {
          headers: { Authorization: `Bearer ${user?.token}` },
        });
        setOrders(data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    if (user) fetch();
  }, [user]);

  return (
    <div className="min-h-screen pt-24 pb-16 px-6 md:px-12 relative overflow-hidden" style={{ background: '#E8E5DF' }}>
      {/* Ambient blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div style={{ position: 'absolute', width: '420px', height: '420px', background: 'radial-gradient(circle, rgba(164,154,135,0.20) 0%, transparent 70%)', top: '-60px', right: '-60px', borderRadius: '50%', filter: 'blur(55px)' }} />
        <div style={{ position: 'absolute', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(165,165,141,0.14) 0%, transparent 70%)', bottom: '10%', left: '-40px', borderRadius: '50%', filter: 'blur(45px)' }} />
      </div>

      <div className="max-w-3xl mx-auto relative z-10">
        <div className="mb-10 pb-5" style={{ borderBottom: '1px solid rgba(150,143,131,0.22)' }}>
          <span className="text-xs font-bold uppercase tracking-[0.20em] mb-2 block" style={{ color: '#6B6560' }}>
            Purchase Records
          </span>
          <h1 className="font-black mb-1" style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', color: '#1F1F1F', letterSpacing: '-0.04em' }}>
            Order History
          </h1>
          <p className="text-sm" style={{ color: '#4A4A4A' }}>
            Track and review all your past culinary purchases and active deliveries.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20 gap-3">
            <div className="spinner" />
            <span className="text-sm" style={{ color: '#4A4A4A' }}>Loading orders...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl p-16 text-center max-w-lg mx-auto flex flex-col items-center justify-center space-y-5" style={gp}>
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.60)', border: '1px solid rgba(150,143,131,0.25)' }}
            >
              <ShoppingBag className="w-6 h-6" style={{ color: '#4A4A4A' }} />
            </div>
            <div>
              <h3 className="font-bold text-lg" style={{ color: '#1F1F1F' }}>No Orders Placed</h3>
              <p className="text-xs mt-1 leading-relaxed max-w-xs" style={{ color: '#6B6560' }}>
                Start browsing our gourmet selection to place your first order.
              </p>
            </div>
            <Link
              to="/menu"
              className="px-6 py-3 rounded-xl font-bold text-sm text-white transition-all"
              style={{ background: '#1F1F1F', boxShadow: '0 4px 16px rgba(31,31,31,0.20)' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#363636'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#1F1F1F'; }}
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => {
              const sc = statusConfig[order.status] || statusConfig.placed;
              return (
                <div
                  key={order._id}
                  className="rounded-3xl p-6 transition-all duration-300"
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
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <Package className="w-4 h-4" style={{ color: '#A49A87' }} />
                        <span className="font-bold font-mono text-xs uppercase tracking-wider" style={{ color: '#1F1F1F' }}>
                          #{order._id.slice(-8).toUpperCase()}
                        </span>
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase"
                          style={{ background: sc.bg, color: sc.color }}
                        >
                          {sc.label}
                        </span>
                      </div>
                      <p className="text-[11px] flex items-center gap-1.5 font-medium" style={{ color: '#4A4A4A' }}>
                        <Clock className="w-3.5 h-3.5" style={{ color: '#6B6560' }} />
                        {new Date(order.createdAt).toLocaleString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </p>
                      <p className="text-[10px] font-semibold tracking-wider capitalize" style={{ color: '#6B6560' }}>
                        {order.orderType?.replace('_', ' ')} · {order.items?.length} Item(s)
                      </p>
                    </div>

                    <div className="flex items-center gap-5">
                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: '#6B6560' }}>Billed</p>
                        <p className="font-black text-lg" style={{ color: '#1F1F1F', letterSpacing: '-0.03em' }}>
                          ₹{order.finalAmount}
                        </p>
                      </div>
                      <Link
                        to={`/order-tracking/${order._id}`}
                        className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-250"
                        style={{
                          background: 'rgba(255,255,255,0.60)',
                          border: '1px solid rgba(150,143,131,0.28)',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#1F1F1F'; e.currentTarget.querySelector('svg').style.color = '#FFFFFF'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.60)'; e.currentTarget.querySelector('svg').style.color = '#4A4A4A'; }}
                      >
                        <ChevronRight className="w-4 h-4" style={{ color: '#4A4A4A' }} />
                      </Link>
                    </div>
                  </div>

                  {/* Item Tags */}
                  <div className="mt-4 pt-3.5 flex flex-wrap gap-2" style={{ borderTop: '1px solid rgba(150,143,131,0.18)' }}>
                    {order.items?.slice(0, 4).map(item => (
                      <span
                        key={item._id}
                        className="text-[9px] px-2.5 py-1 rounded-full font-medium"
                        style={{ background: 'rgba(255,255,255,0.60)', color: '#4A4A4A', border: '1px solid rgba(150,143,131,0.20)' }}
                      >
                        {item.name} ×{item.quantity}
                      </span>
                    ))}
                    {order.items?.length > 4 && (
                      <span className="text-[9px] px-2.5 py-1 font-semibold" style={{ color: '#6B6560' }}>
                        +{order.items.length - 4} More
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;
