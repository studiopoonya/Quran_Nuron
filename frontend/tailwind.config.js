/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        arabic: ['Scheherazade New', 'serif'],
        sans:   ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50:  '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
          950: '#172554',
        },
        // Islamic gold accent
        gold: {
          50:  '#FFFBEB',
          100: '#FEF3C7',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        // Surface colors for backgrounds
        surface: {
          50:  '#F8FAFF',
          100: '#F1F5FF',
        },
      },
      backgroundImage: {
        'gradient-brand':    'linear-gradient(135deg, #1E3A8A 0%, #1a4fa8 50%, #1558b0 100%)',
        'gradient-gold':     'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
        'gradient-emerald':  'linear-gradient(135deg, #059669 0%, #047857 100%)',
        'gradient-purple':   'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
        'gradient-rose':     'linear-gradient(135deg, #F43F5E 0%, #E11D48 100%)',
        'gradient-card':     'linear-gradient(145deg, #ffffff 0%, #f8faff 100%)',
      },
      boxShadow: {
        'card':       '0 1px 3px 0 rgba(30,58,138,0.06), 0 1px 2px -1px rgba(30,58,138,0.04)',
        'card-hover': '0 8px 24px -4px rgba(30,58,138,0.12), 0 2px 8px -2px rgba(30,58,138,0.08)',
        'blue':       '0 8px 32px -4px rgba(30,58,138,0.25)',
        'gold':       '0 8px 32px -4px rgba(245,158,11,0.30)',
        'nav':        '0 -1px 20px 0 rgba(30,58,138,0.08), 0 -1px 4px 0 rgba(0,0,0,0.04)',
        'header':     '0 4px 24px -2px rgba(30,58,138,0.20)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      animation: {
        'fade-in':    'fadeIn 0.3s ease-out',
        'slide-up':   'slideUp 0.4s cubic-bezier(0.16,1,0.3,1)',
        'slide-down': 'slideDown 0.35s cubic-bezier(0.16,1,0.3,1)',
        'slide-left': 'slideLeft 0.35s cubic-bezier(0.16,1,0.3,1)',
        'scale-in':   'scaleIn 0.25s cubic-bezier(0.16,1,0.3,1)',
        'float':      'float 3s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'bounce-in':  'bounceIn 0.5s cubic-bezier(0.34,1.56,0.64,1)',
      },
      keyframes: {
        fadeIn:    { from: { opacity: '0' },                                          to: { opacity: '1' } },
        slideUp:   { from: { opacity: '0', transform: 'translateY(20px)' },           to: { opacity: '1', transform: 'translateY(0)' } },
        slideDown: { from: { opacity: '0', transform: 'translateY(-16px)' },          to: { opacity: '1', transform: 'translateY(0)' } },
        slideLeft: { from: { opacity: '0', transform: 'translateX(16px)' },           to: { opacity: '1', transform: 'translateX(0)' } },
        scaleIn:   { from: { opacity: '0', transform: 'scale(0.93)' },                to: { opacity: '1', transform: 'scale(1)' } },
        bounceIn:  { from: { opacity: '0', transform: 'scale(0.8)' },                 to: { opacity: '1', transform: 'scale(1)' } },
        float:     { '0%,100%': { transform: 'translateY(0)' },                       '50%': { transform: 'translateY(-6px)' } },
        pulseSoft: { '0%,100%': { opacity: '1' },                                     '50%': { opacity: '0.6' } },
      },
    },
  },
  plugins: [],
};
