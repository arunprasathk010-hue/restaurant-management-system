import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { loginStart, loginSuccess, loginFailure } from '../store/slices/authSlice.js';
import { Mail, Lock, User as UserIcon, Shield, ArrowRight, AlertCircle, RefreshCw, ChefHat, Eye, EyeOff } from 'lucide-react';
import axios from 'axios';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, error } = useSelector((state) => state.auth);

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [showPassword, setShowPassword] = useState(false);

  const redirect = new URLSearchParams(location.search).get('redirect') || '/';

  useEffect(() => {
    if (user) navigate(redirect);
  }, [user, navigate, redirect]);

  const getBackendCandidates = () => {
    const configuredUrl = import.meta.env.VITE_BACKEND_URL?.trim();
    const candidates = [];

    if (configuredUrl) {
      candidates.push(configuredUrl.replace(/\/$/, ''));
    }

    candidates.push('http://localhost:5001', 'http://localhost:5000');
    return [...new Set(candidates)];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(loginStart());

    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const payload = isRegister ? { name, email, password, role } : { email, password };

      let lastError = null;

      for (const backendUrl of getBackendCandidates()) {
        try {
          const { data } = await axios.post(`${backendUrl}${endpoint}`, payload, { timeout: 4000 });
          dispatch(loginSuccess(data));
          return;
        } catch (err) {
          lastError = err;
        }
      }

      dispatch(loginFailure(lastError?.response?.data?.message || 'Authentication failed. Please check credentials.'));
    } catch (err) {
      dispatch(loginFailure('Authentication failed. Please check credentials.'));
    }
  };

  const handleQuickLogin = (quickRole) => {
    const roleEmails = {
      customer: 'customer@royalgrove.com',
      admin: 'admin@royalgrove.com',
      kitchen: 'kitchen@royalgrove.com',
      cashier: 'cashier@royalgrove.com',
      delivery: 'delivery@royalgrove.com',
    };
    setEmail(roleEmails[quickRole]);
    setPassword('password123');
    setIsRegister(false);
  };

  const inputStyle = {
    width: '100%',
    background: 'rgba(255,255,255,0.55)',
    backdropFilter: 'blur(8px)',
    border: '1px solid rgba(150,143,131,0.30)',
    borderRadius: '12px',
    padding: '13px 42px 13px 44px',
    color: '#1F1F1F',
    fontSize: '0.875rem',
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
  };

  return (
    <div
      className="min-h-screen pt-24 pb-16 px-5 flex flex-col justify-center items-center relative overflow-hidden"
      style={{ background: '#E8E5DF' }}
    >
      {/* Ambient stone blobs */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: '420px', height: '420px',
          background: 'radial-gradient(circle, rgba(164,154,135,0.22) 0%, transparent 70%)',
          top: '-80px', right: '-60px', borderRadius: '50%', filter: 'blur(40px)',
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          width: '340px', height: '340px',
          background: 'radial-gradient(circle, rgba(165,165,141,0.18) 0%, transparent 70%)',
          bottom: '40px', left: '-80px', borderRadius: '50%', filter: 'blur(40px)',
        }}
      />

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
            style={{ background: '#1F1F1F', boxShadow: '0 8px 20px rgba(31,31,31,0.15)' }}
          >
            <span className="text-white text-3xl font-serif" style={{ marginTop: '-4px' }}>♔</span>
          </div>
          <h1
            className="text-3xl font-black mb-2"
            style={{ color: '#1F1F1F', letterSpacing: '-0.03em' }}
          >
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p className="text-sm font-medium" style={{ color: '#4A4A4A' }}>
            {isRegister
              ? 'Join The Royal Grove experience'
              : 'Sign in to the Unified Restaurant Platform'}
          </p>
        </div>

        {/* Main Card */}
        <div
          className="rounded-3xl p-8 space-y-5"
          style={{
            background: 'rgba(255,255,255,0.45)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(150,143,131,0.22)',
            boxShadow: '0 20px 60px rgba(31,24,12,0.12), 0 4px 16px rgba(31,24,12,0.05)',
          }}
        >
          {/* Error Message */}
          {error && (
            <div
              className="rounded-xl p-3.5 text-sm flex gap-2.5 items-start"
              style={{
                background: 'rgba(180,60,60,0.08)',
                border: '1px solid rgba(180,60,60,0.22)',
                color: '#8B2A2A',
              }}
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label
                  className="block mb-2 text-xs font-bold uppercase tracking-[0.12em]"
                  style={{ color: '#4A4A4A' }}
                >
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                    style={{ color: '#6B6560' }}
                  />
                  <input
                    type="text"
                    required
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={inputStyle}
                    onFocus={e => {
                      e.target.style.borderColor = 'rgba(150,143,131,0.55)';
                      e.target.style.boxShadow = '0 0 0 3px rgba(150,143,131,0.15)';
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = 'rgba(150,143,131,0.30)';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>
            )}

            <div>
              <label
                className="block mb-2 text-xs font-bold uppercase tracking-[0.12em]"
                style={{ color: '#4A4A4A' }}
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                  style={{ color: '#6B6560' }}
                />
                <input
                  type="email"
                  required
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={inputStyle}
                  onFocus={e => {
                    e.target.style.borderColor = 'rgba(150,143,131,0.55)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(150,143,131,0.15)';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = 'rgba(150,143,131,0.30)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label
                  className="text-xs font-bold uppercase tracking-[0.12em]"
                  style={{ color: '#4A4A4A' }}
                >
                  Password
                </label>
                {!isRegister && (
                  <span
                    className="text-[10px] font-semibold uppercase tracking-wider cursor-pointer"
                    style={{ color: '#6B6560' }}
                  >
                    Forgot?
                  </span>
                )}
              </div>
              <div className="relative">
                <Lock
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                  style={{ color: '#6B6560' }}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={inputStyle}
                  onFocus={e => {
                    e.target.style.borderColor = 'rgba(150,143,131,0.55)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(150,143,131,0.15)';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = 'rgba(150,143,131,0.30)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: '#6B6560',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label
                  className="block mb-2 text-xs font-bold uppercase tracking-[0.12em]"
                  style={{ color: '#4A4A4A' }}
                >
                  Role
                </label>
                <div className="relative">
                  <Shield
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                    style={{ color: '#6B6560' }}
                  />
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }}
                  >
                    <option value="customer">Customer</option>
                    <option value="delivery">Delivery Partner</option>
                    <option value="kitchen">Kitchen Staff</option>
                    <option value="cashier">Cashier</option>
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 text-white transition-all duration-250"
              style={{
                background: loading ? '#4A4A4A' : '#1F1F1F',
                boxShadow: '0 6px 20px rgba(31,31,31,0.24)',
                transform: 'none',
              }}
              onMouseEnter={e => {
                if (!loading) {
                  e.currentTarget.style.background = '#363636';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 10px 28px rgba(31,31,31,0.30)';
                }
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = loading ? '#4A4A4A' : '#1F1F1F';
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(31,31,31,0.24)';
              }}
            >
              {loading
                ? <RefreshCw className="w-4 h-4 animate-spin" />
                : isRegister ? 'Create Account' : 'Sign In'
              }
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="text-center pt-1">
            <button
              onClick={() => setIsRegister(!isRegister)}
              className="text-sm font-medium transition-colors"
              style={{ color: '#4A4A4A' }}
              onMouseEnter={e => e.currentTarget.style.color = '#1F1F1F'}
              onMouseLeave={e => e.currentTarget.style.color = '#4A4A4A'}
            >
              {isRegister
                ? 'Already have an account? Sign In'
                : "Don't have an account? Register"}
            </button>
          </div>
        </div>

        {/* Demo Quick Login */}
        <div
          className="mt-5 rounded-2xl p-5"
          style={{
            background: 'rgba(255,255,255,0.38)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(150,143,131,0.20)',
            boxShadow: '0 4px 16px rgba(31,24,12,0.06)',
          }}
        >
          <p
            className="text-center text-[10px] uppercase font-bold tracking-[0.2em] mb-3"
            style={{ color: '#6B6560' }}
          >
            Quick Demo Access
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: '👤 Customer', role: 'customer' },
              { label: '⚙️ Admin', role: 'admin' },
              { label: '🍳 Kitchen', role: 'kitchen' },
              { label: '🛵 Delivery', role: 'delivery' },
            ].map(({ label, role: r }) => (
              <button
                key={r}
                onClick={() => handleQuickLogin(r)}
                className="px-3 py-2.5 rounded-xl text-xs font-bold transition-all"
                style={{
                  background: 'rgba(255,255,255,0.50)',
                  border: '1px solid rgba(150,143,131,0.22)',
                  color: '#4A4A4A',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.70)';
                  e.currentTarget.style.color = '#1F1F1F';
                  e.currentTarget.style.borderColor = 'rgba(150,143,131,0.45)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.50)';
                  e.currentTarget.style.color = '#4A4A4A';
                  e.currentTarget.style.borderColor = 'rgba(150,143,131,0.22)';
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
