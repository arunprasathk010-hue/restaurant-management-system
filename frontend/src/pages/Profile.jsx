import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfileSuccess } from '../store/slices/authSlice.js';
import { User, Phone, Mail, MapPin, Gift, Package, Edit3, Save, X } from 'lucide-react';
import axios from 'axios';

const gp = {
  background: 'rgba(255,255,255,0.45)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(150,143,131,0.22)',
  boxShadow: '0 8px 24px rgba(31,24,12,0.07)',
};

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const getAvatarUrl = () => {
    if (!user) return '';
    if (!user.avatar || user.avatar.includes('photo-1535713875002-d1d0cf377fde')) {
      const colors = {
        admin: '968f83',
        kitchen: 'a5a58d',
        cashier: 'a49a87',
        delivery: '6b6560',
        customer: '1f1f1f'
      };
      const color = colors[user.role] || '1f1f1f';
      return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name || 'User')}&backgroundColor=${color}`;
    }
    return user.avatar;
  };

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSave = async () => {
    setSaving(true);
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const { data } = await axios.put(
        `${backendUrl}/api/auth/profile`,
        { name, phone },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      dispatch(updateProfileSuccess(data));
      setMsg('Profile updated successfully!');
      setEditing(false);
    } catch (e) {
      setMsg('Update failed. Please try again.');
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const roleColors = {
    admin:    { bg: 'rgba(164,154,135,0.25)', color: '#4A4A4A', border: 'rgba(150,143,131,0.35)' },
    kitchen:  { bg: 'rgba(165,165,141,0.20)', color: '#4A4A4A', border: 'rgba(150,143,131,0.28)' },
    cashier:  { bg: 'rgba(165,165,141,0.20)', color: '#4A4A4A', border: 'rgba(150,143,131,0.28)' },
    delivery: { bg: 'rgba(165,165,141,0.20)', color: '#4A4A4A', border: 'rgba(150,143,131,0.28)' },
    customer: { bg: 'rgba(255,255,255,0.55)', color: '#4A4A4A', border: 'rgba(150,143,131,0.22)' },
  };

  const rc = roleColors[user?.role] || roleColors.customer;

  const inputStyle = {
    width: '100%',
    background: 'rgba(255,255,255,0.60)',
    border: '1px solid rgba(150,143,131,0.30)',
    borderRadius: '12px',
    padding: '12px 14px',
    color: '#1F1F1F',
    fontSize: '0.875rem',
    fontFamily: 'inherit',
    outline: 'none',
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-6 md:px-12 relative overflow-hidden" style={{ background: '#E8E5DF' }}>
      {/* Ambient blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div style={{ position: 'absolute', width: '420px', height: '420px', background: 'radial-gradient(circle, rgba(164,154,135,0.20) 0%, transparent 70%)', top: '-60px', right: '-60px', borderRadius: '50%', filter: 'blur(55px)' }} />
        <div style={{ position: 'absolute', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(165,165,141,0.14) 0%, transparent 70%)', bottom: '10%', left: '-40px', borderRadius: '50%', filter: 'blur(45px)' }} />
      </div>

      <div className="max-w-2xl mx-auto space-y-5 relative z-10">

        {/* Page Title */}
        <div className="mb-6 pb-4" style={{ borderBottom: '1px solid rgba(150,143,131,0.22)' }}>
          <span className="text-xs font-bold uppercase tracking-[0.20em] mb-2 block" style={{ color: '#6B6560' }}>
            Account Ledger
          </span>
          <h1 className="font-black" style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#1F1F1F', letterSpacing: '-0.03em' }}>
            Client Profile
          </h1>
        </div>

        {/* Profile Card */}
        <div className="rounded-3xl p-7 relative overflow-hidden" style={gp}>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            {/* Avatar + Role Badge */}
            <div className="relative flex-shrink-0">
              <img
                src={getAvatarUrl()}
                alt={user?.name}
                className="w-20 h-20 rounded-2xl object-cover transition-all duration-300"
                style={{ border: '2px solid rgba(150,143,131,0.30)' }}
              />
              <span
                className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-lg text-[9px] font-bold uppercase"
                style={{ background: rc.bg, color: rc.color, border: `1px solid ${rc.border}` }}
              >
                {user?.role}
              </span>
            </div>

            <div className="flex-1 space-y-4 w-full">
              {editing ? (
                <div className="space-y-3">
                  <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    style={inputStyle}
                    placeholder="Full Name"
                    onFocus={e => { e.target.style.borderColor = 'rgba(150,143,131,0.55)'; e.target.style.boxShadow = '0 0 0 3px rgba(150,143,131,0.12)'; }}
                    onBlur={e => { e.target.style.borderColor = 'rgba(150,143,131,0.30)'; e.target.style.boxShadow = 'none'; }}
                  />
                  <input
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    style={inputStyle}
                    placeholder="Phone Number"
                    onFocus={e => { e.target.style.borderColor = 'rgba(150,143,131,0.55)'; e.target.style.boxShadow = '0 0 0 3px rgba(150,143,131,0.12)'; }}
                    onBlur={e => { e.target.style.borderColor = 'rgba(150,143,131,0.30)'; e.target.style.boxShadow = 'none'; }}
                  />
                  <div className="flex gap-2 justify-center sm:justify-start">
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white transition-all"
                      style={{ background: '#1F1F1F' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#363636'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#1F1F1F'; }}
                    >
                      <Save size={13} /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      onClick={() => setEditing(false)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all"
                      style={{
                        background: 'rgba(255,255,255,0.55)',
                        border: '1px solid rgba(150,143,131,0.30)',
                        color: '#4A4A4A',
                      }}
                    >
                      <X size={13} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <h2 className="text-2xl font-bold" style={{ color: '#1F1F1F', letterSpacing: '-0.02em' }}>
                    {user?.name}
                  </h2>
                  <div className="space-y-2 text-xs font-medium">
                    <div className="flex items-center gap-2.5 justify-center sm:justify-start" style={{ color: '#4A4A4A' }}>
                      <Mail className="w-4 h-4" style={{ color: '#6B6560' }} />
                      <span>{user?.email}</span>
                    </div>
                    <div className="flex items-center gap-2.5 justify-center sm:justify-start" style={{ color: '#4A4A4A' }}>
                      <Phone className="w-4 h-4" style={{ color: '#6B6560' }} />
                      <span>{user?.phone || 'No contact set'}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setEditing(true)}
                    className="mt-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.55)',
                      border: '1px solid rgba(150,143,131,0.30)',
                      color: '#1F1F1F',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.80)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.55)'; }}
                  >
                    <Edit3 size={12} /> Edit Profile
                  </button>
                </div>
              )}
              {msg && (
                <p
                  className="text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-lg inline-block"
                  style={{ background: 'rgba(101,119,93,0.14)', color: '#3D5A30', border: '1px solid rgba(101,119,93,0.22)' }}
                >
                  {msg}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Loyalty Points */}
        <div className="rounded-3xl p-6 flex items-center gap-5 relative overflow-hidden" style={gp}>
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: '#1F1F1F', boxShadow: '0 4px 16px rgba(31,31,31,0.20)' }}
          >
            <Gift className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#6B6560' }}>Loyalty Ledger</p>
            <p className="font-black leading-none mt-1" style={{ fontSize: '2rem', color: '#1F1F1F', letterSpacing: '-0.04em' }}>
              {user?.loyaltyPoints || 0}
              <span className="text-sm font-normal ml-2" style={{ color: '#4A4A4A', letterSpacing: 'normal' }}>Points</span>
            </p>
            <p className="text-[10px] mt-2 font-medium" style={{ color: '#6B6560' }}>
              Earn 1 point per ₹100 spent. Redeem at checkout for instant savings.
            </p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { href: '/orders', icon: <Package size={20} />, label: 'Order History', sub: 'Review past purchases' },
            { href: '/reservations', icon: <MapPin size={20} />, label: 'Reservations', sub: 'Manage booking schedules' },
          ].map(link => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-2xl p-5 flex items-center gap-4 transition-all duration-250"
              style={gp}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 20px 48px rgba(31,24,12,0.11)';
                e.currentTarget.style.background = 'rgba(255,255,255,0.62)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(31,24,12,0.07)';
                e.currentTarget.style.background = 'rgba(255,255,255,0.45)';
              }}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: '#1F1F1F', color: '#FFFFFF', boxShadow: '0 4px 12px rgba(31,31,31,0.18)' }}
              >
                {link.icon}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#1F1F1F' }}>{link.label}</p>
                <p className="text-[10px] font-medium mt-0.5" style={{ color: '#6B6560' }}>{link.sub}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;
