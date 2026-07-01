import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Calendar, ArrowRight, Star, ChefHat, Truck, Users, Sparkles, CheckCircle, Utensils } from 'lucide-react';
import QRScanner from '../components/QRScanner.jsx';

const featureCards = [
  {
    icon: <ChefHat size={22} />,
    title: 'Live Kitchen Board',
    desc: 'Real-time order queue with prep timers. Kitchen staff advance dishes through live stages.',
  },
  {
    icon: <Truck size={22} />,
    title: 'Delivery Tracking',
    desc: 'Live status updates. Customers watch orders move from preparation to final delivery.',
  },
  {
    icon: <Calendar size={22} />,
    title: 'Table Reservations',
    desc: 'Pick date, time, guests, and special requests. Admins approve tables with one tap.',
  },
  {
    icon: <Sparkles size={22} />,
    title: 'AI Food Suggestions',
    desc: 'Context-aware recommendations cross-reference your cart to suggest perfect pairings.',
  },
  {
    icon: <Star size={22} />,
    title: 'Reviews & Ratings',
    desc: 'Verified-purchase reviews. Average ratings auto-update after every submission.',
  },
  {
    icon: <Users size={22} />,
    title: '5-Role Access Control',
    desc: 'Customer, Admin, Kitchen, Cashier, Delivery — each with isolated dashboards.',
  },
];

const workflowSteps = [
  { step: '01', title: 'Browse & Add', desc: 'Filter by category, Veg/Non-Veg, price or rating. Add to cart instantly.' },
  { step: '02', title: 'Choose Type', desc: 'Dine-in (scan table QR), Delivery, or Takeaway — all in one drawer.' },
  { step: '03', title: 'Apply Coupon', desc: 'Enter promo codes or redeem loyalty points at checkout.' },
  { step: '04', title: 'Pay & Track', desc: 'Pay via UPI, card, or COD. Watch your order in real-time.' },
];

const highlights = [
  'Contactless QR table ordering',
  'Real-time order tracking',
  '5 dedicated role dashboards',
  'AI-powered menu suggestions',
  'Table reservation system',
  'Loyalty points & coupons',
];

const useReveal = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
};

const Home = () => {
  const [qrOpen, setQrOpen] = useState(false);
  useReveal();

  const glassPanelStyle = {
    background: 'rgba(255,255,255,0.45)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(150,143,131,0.22)',
    boxShadow: '0 12px 40px rgba(31,24,12,0.08)',
  };

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{ background: '#E8E5DF' }}
    >
      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <section
        className="relative min-h-screen flex items-center pt-24 pb-20 px-6 md:px-16 xl:px-24 overflow-hidden"
      >
        {/* Stone ambient background shapes */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            style={{
              position: 'absolute', width: '600px', height: '600px',
              background: 'radial-gradient(circle, rgba(164,154,135,0.25) 0%, transparent 70%)',
              top: '-100px', right: '-80px', borderRadius: '50%', filter: 'blur(60px)',
            }}
          />
          <div
            style={{
              position: 'absolute', width: '400px', height: '400px',
              background: 'radial-gradient(circle, rgba(165,165,141,0.20) 0%, transparent 70%)',
              bottom: '-60px', left: '-60px', borderRadius: '50%', filter: 'blur(50px)',
            }}
          />
          <div
            style={{
              position: 'absolute', width: '300px', height: '300px',
              background: 'radial-gradient(circle, rgba(150,143,131,0.12) 0%, transparent 70%)',
              top: '40%', left: '30%', borderRadius: '50%', filter: 'blur(40px)',
            }}
          />
        </div>

        <div className="w-full max-w-4xl mx-auto text-center relative z-10 flex flex-col items-center">
          
          {/* Tag */}
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8"
            style={{
              background: 'rgba(255,255,255,0.50)',
              border: '1px solid rgba(150,143,131,0.25)',
              boxShadow: '0 2px 8px rgba(31,24,12,0.06)',
            }}
          >
            <div className="w-2 h-2 rounded-full bg-[#A49A87]" />
            <span
              className="text-xs font-bold uppercase tracking-[0.18em]"
              style={{ color: '#4A4A4A' }}
            >
              Unified Restaurant Platform
            </span>
          </div>

          {/* Logo Title */}
          <h1
            className="font-black mb-6 leading-[1.08] text-center uppercase font-serif"
            style={{
              fontSize: 'clamp(2.5rem, 5.5vw, 5rem)',
              color: '#1F1F1F',
              letterSpacing: '0.04em',
            }}
          >
            The Royal Grove
            <br />
            <span
              className="text-base md:text-lg block tracking-[0.25em] mt-3"
              style={{
                background: 'linear-gradient(135deg, #1F1F1F 0%, #4A4A4A 50%, #A49A87 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Fine Dining & Culinary Experience
            </span>
          </h1>

          <h2
            className="text-xl md:text-2xl font-bold tracking-tight mb-5 max-w-2xl text-center font-serif"
            style={{ color: '#1F1F1F' }}
          >
            A Refined Dining Experience Crafted for Every Occasion
          </h2>

          <p
            className="text-base leading-relaxed mb-10 max-w-2xl text-center font-medium"
            style={{ color: '#4A4A4A' }}
          >
            Experience exceptional cuisine, elegant interiors, and impeccable hospitality in a setting designed for memorable moments.
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-12">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold text-sm text-white transition-all duration-300"
              style={{
                background: '#1F1F1F',
                boxShadow: '0 8px 24px rgba(31,31,31,0.25)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = '#363636';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 14px 32px rgba(31,31,31,0.30)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = '#1F1F1F';
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(31,31,31,0.25)';
              }}
            >
              Explore Menu <ArrowRight size={16} />
            </Link>
            <button
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold text-sm transition-all duration-300"
              style={{
                background: 'rgba(255,255,255,0.55)',
                border: '1px solid rgba(150,143,131,0.30)',
                color: '#1F1F1F',
                boxShadow: '0 4px 16px rgba(31,24,12,0.07)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.80)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.55)';
                e.currentTarget.style.transform = 'none';
              }}
            >
              <QrCode size={16} /> Scan Table QR
            </button>
            <Link
              to="/reservations"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold text-sm transition-all duration-300"
              style={{
                background: 'rgba(255,255,255,0.55)',
                border: '1px solid rgba(150,143,131,0.30)',
                color: '#1F1F1F',
                boxShadow: '0 4px 16px rgba(31,24,12,0.07)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.80)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.55)';
                e.currentTarget.style.transform = 'none';
              }}
            >
              <Calendar size={16} /> Book a Table
            </Link>
          </div>

          {/* Highlights */}
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 max-w-2xl">
            {highlights.map((h) => (
              <div key={h} className="flex items-center gap-2.5">
                <CheckCircle size={14} style={{ color: '#A49A87', flexShrink: 0 }} />
                <span className="text-sm font-medium" style={{ color: '#4A4A4A' }}>{h}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────────────────────── */}
      <section className="py-28 px-6 md:px-16 xl:px-24" style={{ background: '#DDD9D1' }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 reveal">
            <p
              className="text-xs font-bold uppercase tracking-[0.18em] mb-4"
              style={{ color: '#6B6560' }}
            >
              Platform Features
            </p>
            <h2
              className="font-black mb-5"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', color: '#1F1F1F', letterSpacing: '-0.03em' }}
            >
              Built for Every Role
            </h2>
            <p className="text-base max-w-xl mx-auto" style={{ color: '#4A4A4A' }}>
              A fully integrated system where each team member has a dedicated workspace,
              all connected in real time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featureCards.map((card, i) => (
              <div
                key={card.title}
                className="reveal rounded-2xl p-7 transition-all duration-400 group"
                style={{
                  background: 'rgba(255,255,255,0.42)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  border: '1px solid rgba(150,143,131,0.20)',
                  boxShadow: '0 4px 16px rgba(31,24,12,0.05)',
                  transitionDelay: `${i * 60}ms`,
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 20px 48px rgba(31,24,12,0.11)';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.62)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(31,24,12,0.05)';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.42)';
                }}
              >
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center mb-5"
                  style={{
                    background: '#1F1F1F',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(31,31,31,0.18)',
                  }}
                >
                  {card.icon}
                </div>
                <h3
                  className="text-lg font-bold mb-2"
                  style={{ color: '#1F1F1F', letterSpacing: '-0.02em' }}
                >
                  {card.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: '#4A4A4A' }}>
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WORKFLOW ─────────────────────────────────────────────────────────── */}
      <section className="py-28 px-6 md:px-16 xl:px-24" style={{ background: '#E8E5DF' }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 reveal">
            <p
              className="text-xs font-bold uppercase tracking-[0.18em] mb-4"
              style={{ color: '#6B6560' }}
            >
              Ordering Experience
            </p>
            <h2
              className="font-black mb-5"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', color: '#1F1F1F', letterSpacing: '-0.03em' }}
            >
              Four Steps to Perfect
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {workflowSteps.map((step, i) => (
              <div
                key={step.step}
                className="reveal rounded-2xl p-7 relative"
                style={{
                  background: 'rgba(255,255,255,0.45)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  border: '1px solid rgba(150,143,131,0.22)',
                  boxShadow: '0 4px 16px rgba(31,24,12,0.06)',
                  transitionDelay: `${i * 80}ms`,
                }}
              >
                <div
                  className="text-4xl font-black mb-4 leading-none"
                  style={{ color: 'rgba(31,31,31,0.08)', letterSpacing: '-0.04em' }}
                >
                  {step.step}
                </div>
                <h3 className="text-base font-bold mb-2" style={{ color: '#1F1F1F' }}>
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: '#4A4A4A' }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ───────────────────────────────────────────────────────── */}
      <section className="py-24 px-6 md:px-16 xl:px-24" style={{ background: '#DDD9D1' }}>
        <div className="max-w-4xl mx-auto text-center reveal">
          <div
            className="rounded-3xl py-16 px-10 relative overflow-hidden"
            style={{
              background: '#1F1F1F',
              boxShadow: '0 24px 64px rgba(31,31,31,0.25)',
            }}
          >
            {/* Decorative bg shapes */}
            <div
              style={{
                position: 'absolute', width: '300px', height: '300px',
                background: 'radial-gradient(circle, rgba(164,154,135,0.15) 0%, transparent 70%)',
                top: '-60px', right: '-60px', borderRadius: '50%',
              }}
            />
            <div
              style={{
                position: 'absolute', width: '240px', height: '240px',
                background: 'radial-gradient(circle, rgba(165,165,141,0.12) 0%, transparent 70%)',
                bottom: '-40px', left: '-40px', borderRadius: '50%',
              }}
            />

            <div className="relative z-10">
              <p
                className="text-xs font-bold uppercase tracking-[0.20em] mb-5"
                style={{ color: 'rgba(164,154,135,0.85)' }}
              >
                Operations Management
              </p>
              <h2
                className="font-black mb-5 text-white"
                style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', letterSpacing: '-0.03em' }}
              >
                Elevate Your
                <br />Service Standards
              </h2>
              <p className="text-base mb-10 max-w-xl mx-auto" style={{ color: 'rgba(255,255,255,0.68)' }}>
                Connect kitchen staff, delivery couriers, cashiers, and diners in a unified network. Experience hassle-free tracking and instant coordination today.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold text-sm transition-all duration-300"
                  style={{
                    background: 'rgba(255,255,255,0.12)',
                    border: '1px solid rgba(255,255,255,0.20)',
                    color: '#FFFFFF',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.22)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
                    e.currentTarget.style.transform = 'none';
                  }}
                >
                  Explore Menu <ArrowRight size={16} />
                </Link>
                <Link
                  to="/reservations"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold text-sm transition-all duration-300 text-[#1F1F1F]"
                  style={{
                    background: '#E8E5DF',
                    boxShadow: '0 4px 16px rgba(31,31,31,0.10)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = '#F0EDE7';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = '#E8E5DF';
                    e.currentTarget.style.transform = 'none';
                  }}
                >
                  <Calendar size={16} /> Reserve a Table
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QR Scanner Modal */}
      {qrOpen && <QRScanner onClose={() => setQrOpen(false)} />}
    </div>
  );
};

export default Home;
