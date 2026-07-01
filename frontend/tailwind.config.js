/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Stone Path Premium Luxury Palette ──────────────────────────────
        'stone-bg':       '#E8E5DF',   // Primary Background
        'stone-card':     '#A49A87',   // Primary Card
        'stone-card-sec': '#A5A58D',   // Secondary Card
        'stone-sidebar':  '#968F83',   // Sidebar Background
        'stone-text':     '#1F1F1F',   // Primary Text
        'stone-text-sec': '#4A4A4A',   // Secondary Text
        'stone-border':   'rgba(150,143,131,0.2)', // Border color

        // ── Legacy aliases for backward compatibility and clean defaults ──
        primary:   '#E8E5DF',    // Page base
        secondary: '#A49A87',    // Card base
        accent:    '#1F1F1F',    // Dark stone details & CTAs
        highlight: '#4A4A4A',    // Subheadings and info text
        success:   '#A5A58D',    // Neutral green-gray badge
        slateText: '#1F1F1F',    // High-contrast headings
      },
      fontFamily: {
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"Geist"', 'sans-serif'],
        display: ['"Inter"', '"SF Pro Display"', '"Geist"', '-apple-system', 'sans-serif'],
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.3) 100%)',
        'glass-gradient-hover': 'linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.45) 100%)',
        'stone-radial': 'radial-gradient(circle at 50% 50%, rgba(164,154,135,0.15) 0%, transparent 80%)',
        'card-shine': 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.05) 60%)',
      },
      boxShadow: {
        'stone-sm': '0 2px 8px rgba(31,31,31,0.03)',
        'stone-md': '0 8px 24px rgba(31,31,31,0.06), 0 2px 6px rgba(31,31,31,0.02)',
        'stone-lg': '0 16px 40px rgba(31,31,31,0.09), 0 4px 12px rgba(31,31,31,0.03)',
        'stone-xl': '0 24px 64px rgba(31,31,31,0.12), 0 8px 24px rgba(31,31,31,0.04)',
        // Legacy aliases mapped to stone shadows
        'glass': '0 8px 24px rgba(31,31,31,0.05), inset 0 1px 0 rgba(255,255,255,0.5)',
        'glass-hover': '0 16px 40px rgba(31,31,31,0.10), inset 0 1px 0 rgba(255,255,255,0.6)',
      },
      backdropBlur: {
        'xs':  '2px',
        'glass': '20px',
        '2xl': '40px',
      },
      keyframes: {
        fadeSlideUp: {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeSlideDown: {
          '0%':   { opacity: '0', transform: 'translateY(-16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%':   { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.3', transform: 'scale(1)' },
          '50%':      { opacity: '0.5', transform: 'scale(1.06)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        counterUp: {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        spinSlow: {
          '0%':   { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        ripple: {
          '0%':   { transform: 'scale(0)', opacity: '0.3' },
          '100%': { transform: 'scale(4)', opacity: '0' },
        },
        cursorPulse: {
          '0%, 100%': { transform: 'translate(-50%, -50%) scale(1)', opacity: '1' },
          '50%':      { transform: 'translate(-50%, -50%) scale(1.2)', opacity: '0.7' },
        },
        timelineRing: {
          '0%':   { transform: 'translate(-50%, -50%) scale(0.6)', opacity: '0.5' },
          '100%': { transform: 'translate(-50%, -50%) scale(1.8)', opacity: '0' },
        },
        slideInRight: {
          '0%':   { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        slideOutRight: {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-slide-up':    'fadeSlideUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-slide-down':  'fadeSlideDown 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in':          'fadeIn 0.6s ease both',
        'scale-in':         'scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
        'glow-pulse':       'glowPulse 5s ease-in-out infinite',
        'float':            'float 7s ease-in-out infinite',
        'shimmer':          'shimmer 3s linear infinite',
        'counter-up':       'counterUp 0.5s ease both',
        'spin-slow':        'spinSlow 20s linear infinite',
        'ripple':           'ripple 0.6s ease-out',
        'cursor-pulse':     'cursorPulse 2s ease-in-out infinite',
        'timeline-ring':    'timelineRing 1.5s ease-out infinite',
        'slide-in-right':   'slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1) both',
        'slide-out-right':  'slideOutRight 0.3s cubic-bezier(0.7, 0, 0.84, 0) both',
      },
    },
  },
  plugins: [],
}
