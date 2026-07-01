import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingBag, LogOut, Menu, X, ChefHat } from 'lucide-react';
import { logout } from '../store/slices/authSlice.js';

const Navbar = ({ onCartToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);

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

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Menu', path: '/menu' },
    { name: 'Reservations', path: '/reservations' },
  ];

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'admin': return '/admin/dashboard';
      case 'kitchen': return '/kitchen/dashboard';
      case 'delivery': return '/delivery/dashboard';
      case 'cashier': return '/cashier/dashboard';
      default: return '/profile';
    }
  };

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <nav
        className="fixed top-0 left-0 w-full z-50 transition-all duration-500"
        style={{
          background: scrolled
            ? 'rgba(232,229,223,0.88)'
            : 'rgba(232,229,223,0.75)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderBottom: '1px solid rgba(150,143,131,0.22)',
          boxShadow: scrolled
            ? '0 4px 32px rgba(31,24,12,0.10)'
            : '0 2px 16px rgba(31,24,12,0.05)',
        }}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-4 flex items-center justify-between">

          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 select-none group font-serif">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-105"
              style={{
                background: '#1F1F1F',
                boxShadow: '0 4px 12px rgba(31,31,31,0.15)',
              }}
            >
              <span className="text-white text-lg font-serif" style={{ marginTop: '-2px' }}>♔</span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-extrabold text-sm tracking-[0.16em] text-[#1F1F1F] uppercase font-serif">The Royal Grove</span>
              <span className="text-[8px] font-black uppercase tracking-[0.20em] text-[#6B6560] mt-0.5">Fine Dining & Lounge</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className="relative px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-250"
                  style={{
                    color: active ? '#1F1F1F' : '#4A4A4A',
                    background: active ? 'rgba(255,255,255,0.55)' : 'transparent',
                    boxShadow: active ? '0 2px 8px rgba(31,24,12,0.07)' : 'none',
                  }}
                  onMouseEnter={e => {
                    if (!active) {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.35)';
                      e.currentTarget.style.color = '#1F1F1F';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!active) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#4A4A4A';
                    }
                  }}
                >
                  {link.name}
                </Link>
              );
            })}
            {user && (
              <Link
                to={getDashboardPath()}
                className="relative px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-250"
                style={{
                  color: location.pathname.includes('dashboard') || location.pathname === '/profile'
                    ? '#1F1F1F' : '#4A4A4A',
                  background: location.pathname.includes('dashboard') || location.pathname === '/profile'
                    ? 'rgba(255,255,255,0.55)' : 'transparent',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.35)';
                  e.currentTarget.style.color = '#1F1F1F';
                }}
                onMouseLeave={e => {
                  if (!location.pathname.includes('dashboard') && location.pathname !== '/profile') {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#4A4A4A';
                  }
                }}
              >
                Dashboard
              </Link>
            )}
          </div>

          {/* Right Controls */}
          <div className="hidden md:flex items-center gap-3">
            {/* Cart */}
            <button
              onClick={onCartToggle}
              className="relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-250 hover:scale-105"
              style={{
                background: 'rgba(255,255,255,0.55)',
                border: '1px solid rgba(150,143,131,0.25)',
                boxShadow: '0 2px 8px rgba(31,24,12,0.06)',
              }}
            >
              <ShoppingBag className="w-5 h-5" style={{ color: '#1F1F1F' }} />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1.5 -right-1.5 font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center text-white"
                  style={{ background: '#1F1F1F', boxShadow: '0 2px 6px rgba(31,31,31,0.30)' }}
                >
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Auth */}
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all duration-250 hover:scale-[1.02]"
                  style={{
                    background: 'rgba(255,255,255,0.55)',
                    border: '1px solid rgba(150,143,131,0.25)',
                    boxShadow: '0 2px 8px rgba(31,24,12,0.06)',
                  }}
                >
                  <img
                    src={getAvatarUrl()}
                    alt={user.name}
                    className="w-6 h-6 rounded-full object-cover"
                    style={{ border: '1.5px solid rgba(150,143,131,0.30)' }}
                  />
                  <span className="text-[#1F1F1F] font-semibold text-sm">{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-250 hover:scale-105"
                  style={{
                    background: 'rgba(255,255,255,0.55)',
                    border: '1px solid rgba(150,143,131,0.25)',
                    color: '#4A4A4A',
                  }}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-5 py-2.5 rounded-xl font-semibold text-sm text-white transition-all duration-250 hover:scale-[1.02]"
                style={{
                  background: '#1F1F1F',
                  boxShadow: '0 4px 16px rgba(31,31,31,0.22)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = '#363636';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(31,31,31,0.30)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = '#1F1F1F';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(31,31,31,0.22)';
                }}
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={onCartToggle}
              className="relative w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: 'rgba(255,255,255,0.55)',
                border: '1px solid rgba(150,143,131,0.25)',
              }}
            >
              <ShoppingBag className="w-4 h-4" style={{ color: '#1F1F1F' }} />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-white font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center"
                  style={{ background: '#1F1F1F' }}
                >
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: 'rgba(255,255,255,0.55)',
                border: '1px solid rgba(150,143,131,0.25)',
              }}
            >
              {mobileMenuOpen
                ? <X className="w-5 h-5" style={{ color: '#1F1F1F' }} />
                : <Menu className="w-5 h-5" style={{ color: '#1F1F1F' }} />
              }
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 top-[72px] z-40 md:hidden flex flex-col p-6"
          style={{
            background: 'rgba(232,229,223,0.97)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            borderTop: '1px solid rgba(150,143,131,0.22)',
          }}
        >
          <div className="flex flex-col gap-1 flex-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-semibold py-3.5 px-5 rounded-2xl transition-all"
                style={{
                  color: location.pathname === link.path ? '#1F1F1F' : '#4A4A4A',
                  background: location.pathname === link.path ? 'rgba(255,255,255,0.60)' : 'transparent',
                  borderBottom: '1px solid rgba(150,143,131,0.12)',
                }}
              >
                {link.name}
              </Link>
            ))}
            {user && (
              <Link
                to={getDashboardPath()}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-semibold py-3.5 px-5 rounded-2xl text-[#4A4A4A] transition-all"
                style={{ borderBottom: '1px solid rgba(150,143,131,0.12)' }}
              >
                Dashboard
              </Link>
            )}
            {user && (
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-semibold py-3.5 px-5 rounded-2xl text-[#4A4A4A] transition-all"
              >
                My Profile
              </Link>
            )}
          </div>
          <div className="pt-5" style={{ borderTop: '1px solid rgba(150,143,131,0.22)' }}>
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full py-3.5 rounded-2xl flex items-center justify-center gap-2 font-semibold transition-all text-[#1F1F1F]"
                style={{
                  background: 'rgba(255,255,255,0.55)',
                  border: '1px solid rgba(150,143,131,0.25)',
                }}
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3.5 rounded-2xl flex items-center justify-center font-semibold text-white"
                style={{ background: '#1F1F1F', boxShadow: '0 4px 16px rgba(31,31,31,0.22)' }}
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
