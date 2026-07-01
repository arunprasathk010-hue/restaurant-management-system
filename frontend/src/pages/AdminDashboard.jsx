import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { DollarSign, ShoppingBag, Users, Calendar, Check, X, ShieldAlert, TrendingUp } from 'lucide-react';
import axios from 'axios';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, ArcElement
);

const glassPanelStyle = {
  background: 'rgba(255,255,255,0.45)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(150,143,131,0.22)',
  boxShadow: '0 8px 24px rgba(31,24,12,0.07)',
};

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.auth);

  const [stats, setStats] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Per-reservation table selection: { [reservationId]: tableNumber }
  const [selectedTables, setSelectedTables] = useState({});

  const fetchData = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user?.token}` } };
      const [statsRes, resRes, foodRes] = await Promise.all([
        axios.get(`${backendUrl}/api/admin/stats`, config),
        axios.get(`${backendUrl}/api/reservations`, config),
        axios.get(`${backendUrl}/api/foods`),
      ]);
      setStats(statsRes.data);
      setReservations(resRes.data);
      setFoods(foodRes.data);
    } catch (err) {
      setError('Failed to fetch dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') fetchData();
  }, [user]);

  const handleReservationAction = async (id, status, tableNum) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`${backendUrl}/api/reservations/${id}/status`, { status, tableNumber: tableNum }, config);
      fetchData();
    } catch (err) {
      alert('Error updating reservation');
    }
  };

  const handleFoodAvailabilityToggle = async (foodItem) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`${backendUrl}/api/foods/${foodItem._id}`, { availability: !foodItem.availability }, config);
      fetchData();
    } catch (err) {
      alert('Error toggling availability');
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div
        className="min-h-screen pt-24 px-6 flex flex-col items-center justify-center text-center"
        style={{ background: '#E8E5DF' }}
      >
        <ShieldAlert className="w-12 h-12 mb-3" style={{ color: '#9B2B2B' }} />
        <p className="font-bold text-lg" style={{ color: '#1F1F1F' }}>Access Denied</p>
        <p className="text-sm mt-1" style={{ color: '#4A4A4A' }}>This console is reserved for administrators.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div
        className="min-h-screen pt-24 flex items-center justify-center gap-3"
        style={{ background: '#E8E5DF' }}
      >
        <div className="spinner" />
        <span className="text-sm font-medium" style={{ color: '#4A4A4A' }}>Loading admin metrics...</span>
      </div>
    );
  }

  // Stone Path chart configurations
  const salesChartData = {
    labels: stats?.salesTimeline.map(s => s.date) || [],
    datasets: [
      {
        label: 'Daily Revenue (₹)',
        data: stats?.salesTimeline.map(s => s.revenue) || [],
        borderColor: '#1F1F1F',
        backgroundColor: 'rgba(31,31,31,0.06)',
        tension: 0.35,
        fill: true,
        borderWidth: 2,
        pointBackgroundColor: '#FFFFFF',
        pointBorderColor: '#1F1F1F',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const categoryChartData = {
    labels: stats?.categoryDistribution.map(c => c.category) || [],
    datasets: [
      {
        data: stats?.categoryDistribution.map(c => c.count) || [],
        backgroundColor: [
          '#A49A87', '#A5A58D', '#968F83', '#B8B0A0', '#C5BFB0', '#1F1F1F',
        ],
        borderWidth: 2,
        borderColor: '#E8E5DF',
      },
    ],
  };

  const salesChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1F1F1F',
        titleColor: '#F5F2ED',
        bodyColor: '#B3ADA5',
        borderColor: 'rgba(150,143,131,0.20)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 12,
        displayColors: false,
        callbacks: { label: (ctx) => ` Revenue: ₹${ctx.raw}` },
      },
    },
    scales: {
      y: {
        grid: { color: 'rgba(150,143,131,0.12)', drawBorder: false },
        ticks: { color: '#6B6560', font: { family: 'Inter', size: 10 } },
      },
      x: {
        grid: { display: false },
        ticks: { color: '#6B6560', font: { family: 'Inter', size: 10 } },
      },
    },
  };

  const categoryChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#4A4A4A',
          font: { family: 'Inter', size: 10 },
          boxWidth: 10,
          padding: 8,
        },
      },
    },
  };

  const kpiItems = [
    { label: 'Total Revenue', value: `₹${stats?.summary.totalRevenue ?? '—'}`, icon: <DollarSign size={18} style={{ color: '#F5F2ED' }} />, change: '+12%' },
    { label: 'Orders Processed', value: stats?.summary.totalOrders ?? '—', icon: <ShoppingBag size={18} style={{ color: '#F5F2ED' }} />, change: '+8%' },
    { label: 'Active Customers', value: stats?.summary.totalCustomers ?? '—', icon: <Users size={18} style={{ color: '#F5F2ED' }} />, change: '+5%' },
    { label: 'Table Bookings', value: stats?.summary.totalReservations ?? '—', icon: <Calendar size={18} style={{ color: '#F5F2ED' }} />, change: '' },
  ];

  return (
    <div
      className="relative min-h-screen pt-24 pb-16 px-6 md:px-12"
      style={{ background: '#E8E5DF' }}
    >
      {/* Ambient blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div style={{
          position: 'absolute', width: '500px', height: '500px',
          background: 'radial-gradient(circle, rgba(164,154,135,0.22) 0%, transparent 70%)',
          top: '-80px', right: '-80px', borderRadius: '50%', filter: 'blur(60px)',
        }} />
        <div style={{
          position: 'absolute', width: '400px', height: '400px',
          background: 'radial-gradient(circle, rgba(165,165,141,0.15) 0%, transparent 70%)',
          bottom: '10%', left: '-60px', borderRadius: '50%', filter: 'blur(50px)',
        }} />
      </div>

      {/* Header */}
      <div className="mb-10 relative z-10">
        <span
          className="text-xs font-bold uppercase tracking-[0.20em] mb-3 block"
          style={{ color: '#6B6560' }}
        >
          Enterprise Metrics
        </span>
        <h1
          className="font-black mb-2"
          style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', color: '#1F1F1F', letterSpacing: '-0.04em' }}
        >
          Admin Console
        </h1>
        <p className="text-sm" style={{ color: '#4A4A4A' }}>
          Operational analytics, reservations management, and menu control.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8 relative z-10">
        {kpiItems.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl p-6 flex items-center justify-between transition-all duration-300"
            style={glassPanelStyle}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 20px 48px rgba(31,24,12,0.11)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(31,24,12,0.07)';
            }}
          >
            <div>
              <span
                className="text-[10px] font-bold uppercase tracking-[0.14em] block mb-1"
                style={{ color: '#6B6560' }}
              >
                {kpi.label}
              </span>
              <span
                className="text-2xl font-black block mb-1"
                style={{ color: '#1F1F1F', letterSpacing: '-0.03em' }}
              >
                {kpi.value}
              </span>
              {kpi.change && (
                <span className="text-[10px] font-semibold flex items-center gap-1" style={{ color: '#3D5A30' }}>
                  <TrendingUp size={10} /> {kpi.change}
                </span>
              )}
            </div>
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ background: '#1F1F1F', boxShadow: '0 4px 16px rgba(31,31,31,0.20)' }}
            >
              {kpi.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 relative z-10">
        <div className="lg:col-span-8 rounded-2xl p-6" style={glassPanelStyle}>
          <div
            className="flex items-center justify-between pb-4 mb-4"
            style={{ borderBottom: '1px solid rgba(150,143,131,0.18)' }}
          >
            <h3 className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: '#1F1F1F' }}>
              Revenue Flow Timeline
            </h3>
            <span className="text-[10px] font-bold uppercase" style={{ color: '#6B6560' }}>
              Live Updates
            </span>
          </div>
          <div className="h-64">
            <Line data={salesChartData} options={salesChartOptions} />
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl p-6" style={glassPanelStyle}>
          <div
            className="flex items-center justify-between pb-4 mb-4"
            style={{ borderBottom: '1px solid rgba(150,143,131,0.18)' }}
          >
            <h3 className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: '#1F1F1F' }}>
              Category Share
            </h3>
            <span className="text-[10px] font-bold uppercase" style={{ color: '#6B6560' }}>Gourmet Mix</span>
          </div>
          <div className="h-64 flex items-center justify-center">
            <Doughnut data={categoryChartData} options={categoryChartOptions} />
          </div>
        </div>
      </div>

      {/* Operations Management */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* Reservations */}
        <div className="lg:col-span-7 rounded-2xl p-6" style={glassPanelStyle}>
          <div
            className="flex items-center justify-between pb-4 mb-4"
            style={{ borderBottom: '1px solid rgba(150,143,131,0.18)' }}
          >
            <h3 className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: '#1F1F1F' }}>
              Seating Reservations
            </h3>
            <span className="text-[10px] font-bold uppercase" style={{ color: '#6B6560' }}>Pending Review</span>
          </div>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1 scrollbar-none">
            {reservations.length === 0 ? (
              <p className="text-center py-12 text-sm font-medium" style={{ color: '#4A4A4A' }}>
                No pending reservations.
              </p>
            ) : (
              reservations.map(res => (
                <div
                  key={res._id}
                  className="p-4 rounded-xl flex flex-wrap justify-between items-center gap-3 transition-all duration-200"
                  style={{
                    background: 'rgba(255,255,255,0.40)',
                    border: '1px solid rgba(150,143,131,0.18)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.60)';
                    e.currentTarget.style.borderColor = 'rgba(150,143,131,0.30)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.40)';
                    e.currentTarget.style.borderColor = 'rgba(150,143,131,0.18)';
                  }}
                >
                  <div className="space-y-0.5">
                    <span className="text-sm font-bold block" style={{ color: '#1F1F1F' }}>
                      {res.customer?.name}
                    </span>
                    <span className="text-xs font-medium block" style={{ color: '#4A4A4A' }}>
                      {res.guests} guests · {new Date(res.date).toDateString()} · {res.time}
                    </span>
                    <span className="text-[9px] font-mono block" style={{ color: '#6B6560' }}>
                      #{res._id.substring(18).toUpperCase()}
                    </span>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {res.status === 'pending' ? (
                      <div className="flex flex-col gap-2 items-end">
                        {/* Table picker */}
                        <div className="flex items-center gap-1.5">
                          <label
                            style={{ fontSize: '0.6rem', fontWeight: 800, color: '#6B6560', textTransform: 'uppercase', letterSpacing: '0.10em', whiteSpace: 'nowrap' }}
                          >
                            Assign Table
                          </label>
                          <select
                            value={selectedTables[res._id] || ''}
                            onChange={e => setSelectedTables(prev => ({ ...prev, [res._id]: Number(e.target.value) }))}
                            style={{
                              background: 'rgba(255,255,255,0.70)',
                              border: '1px solid rgba(150,143,131,0.30)',
                              borderRadius: '8px',
                              padding: '4px 8px',
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              color: '#1F1F1F',
                              cursor: 'pointer',
                              outline: 'none',
                            }}
                          >
                            <option value="" disabled>Pick Table</option>
                            {[1,2,3,4,5,6,7,8,9,10].map(n => (
                              <option key={n} value={n}>Table {n}</option>
                            ))}
                          </select>
                        </div>

                        {/* Approve / Decline row */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              const tbl = selectedTables[res._id];
                              if (!tbl) { alert('Please pick a table first.'); return; }
                              handleReservationAction(res._id, 'approved', tbl);
                            }}
                            className="px-3.5 py-2 rounded-xl text-[10px] font-bold flex items-center gap-1 transition-all"
                            style={{ background: '#1F1F1F', color: '#FFFFFF' }}
                            onMouseEnter={e => { e.currentTarget.style.background = '#363636'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = '#1F1F1F'; }}
                          >
                            <Check size={12} /> Approve
                          </button>
                          <button
                            onClick={() => handleReservationAction(res._id, 'rejected')}
                            className="px-3.5 py-2 rounded-xl text-[10px] font-bold transition-all"
                            style={{
                              background: 'rgba(180,60,60,0.10)',
                              color: '#8B2A2A',
                              border: '1px solid rgba(180,60,60,0.20)',
                            }}
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-end gap-1.5">
                        <span
                          className="text-[10px] font-bold uppercase px-3 py-1.5 rounded-lg"
                          style={{
                            background: res.status === 'approved'
                              ? 'rgba(101,119,93,0.14)' : 'rgba(150,143,131,0.14)',
                            color: res.status === 'approved' ? '#3D5A30' : '#4A4A4A',
                          }}
                        >
                          {res.status}
                        </span>
                        {res.status === 'approved' && res.tableNumber && (
                          <div className="flex flex-col items-end gap-1">
                            <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#1F1F1F' }}>Table #{res.tableNumber}</span>
                            <img
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=64x64&data=${encodeURIComponent(`royal-grove-table:${res.tableNumber}:${res.qrToken}`)}`}
                              alt={`QR Table ${res.tableNumber}`}
                              style={{ width: 48, height: 48, borderRadius: 6, border: '1px solid rgba(150,143,131,0.25)' }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Menu Availability */}
        <div className="lg:col-span-5 rounded-2xl p-6" style={glassPanelStyle}>
          <div
            className="flex items-center justify-between pb-4 mb-4"
            style={{ borderBottom: '1px solid rgba(150,143,131,0.18)' }}
          >
            <h3 className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: '#1F1F1F' }}>
              Dish Availability
            </h3>
            <span className="text-[10px] font-bold uppercase" style={{ color: '#6B6560' }}>Kitchen Toggle</span>
          </div>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1 scrollbar-none">
            {foods.map(item => (
              <div
                key={item._id}
                className="flex justify-between items-center p-3.5 rounded-xl transition-all duration-200"
                style={{
                  background: 'rgba(255,255,255,0.40)',
                  border: '1px solid rgba(150,143,131,0.18)',
                }}
              >
                <div className="min-w-0 flex-1">
                  <span className="text-sm font-bold block truncate pr-2" style={{ color: '#1F1F1F' }}>
                    {item.name}
                  </span>
                  <span className="text-[9px] uppercase font-semibold tracking-wider block" style={{ color: '#6B6560' }}>
                    {item.category}
                  </span>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <span
                    className="text-[9px] font-bold uppercase px-2.5 py-1 rounded-full"
                    style={{
                      background: item.availability ? 'rgba(101,119,93,0.14)' : 'rgba(150,143,131,0.14)',
                      color: item.availability ? '#3D5A30' : '#6B6560',
                    }}
                  >
                    {item.availability ? 'Active' : 'Sold Out'}
                  </span>
                  <button
                    onClick={() => handleFoodAvailabilityToggle(item)}
                    className="px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.55)',
                      border: '1px solid rgba(150,143,131,0.30)',
                      color: '#1F1F1F',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#1F1F1F'; e.currentTarget.style.color = '#FFFFFF'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.55)'; e.currentTarget.style.color = '#1F1F1F'; }}
                  >
                    Toggle
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
