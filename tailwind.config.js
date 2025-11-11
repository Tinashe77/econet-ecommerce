// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enable dark mode with class strategy
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef2f9',
          100: '#dce5f2',
          200: '#b9cae6',
          300: '#96b0d9',
          400: '#7396cd',
          500: '#507bc0',
          600: '#2e5db4',  // Econet Royal Blue
          700: '#1e3a8a',  // Deep Royal Blue
          800: '#1a2f6e',
          900: '#162452',
        },
        accent: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626', // Econet Red
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        econet: {
          blue: '#1e3a8a',      // Econet primary blue
          lightBlue: '#2e5db4', // Lighter blue variant
          red: '#dc2626',       // Econet red accent
          navy: '#0f172a',      // Dark navy for text
        },
        neutral: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [
    function({ addUtilities }) {
      const newUtilities = {
        '.glass': {
          'background': 'rgba(255, 255, 255, 0.2)',
          'backdrop-filter': 'blur(10px)',
          '-webkit-backdrop-filter': 'blur(10px)',
          'border': '1px solid rgba(255, 255, 255, 0.3)',
        },
        '.gradient-border': {
          'position': 'relative',
          'background': 'linear-gradient(white, white) padding-box, linear-gradient(135deg, #1e3a8a 0%, #dc2626 100%) border-box',
          'border': '2px solid transparent',
        },
        '.gradient-border-subtle': {
          'position': 'relative',
          'border': '1px solid #e5e7eb',
        },
        '.pill-button': {
          'border-radius': '9999px',
          'padding': '0.5rem 1.5rem',
          'font-weight': '500',
          'transition': 'all 0.2s',
        },
        '.card-econet': {
          'background': 'white',
          'border-radius': '1rem',
          'box-shadow': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          'transition': 'all 0.3s ease',
        },
        '.card-econet:hover': {
          'box-shadow': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          'transform': 'translateY(-2px)',
        },
        '.glass-hover': {
          'transition': 'all 0.3s ease',
        },
        '.glass-hover:hover': {
          'transform': 'translateY(-2px)',
        },
        '.glass-econet': {
          'background': 'rgba(255, 255, 255, 0.75)',
          'backdrop-filter': 'blur(20px) saturate(180%)',
          '-webkit-backdrop-filter': 'blur(20px) saturate(180%)',
          'border': '1px solid rgba(255, 255, 255, 0.3)',
        },
        '.btn-rounded': {
          'border-radius': '1.5rem',
          'padding': '0.625rem 1.75rem',
          'font-weight': '600',
          'transition': 'all 0.3s ease',
        },
        '.btn-rounded:hover': {
          'transform': 'translateY(-2px)',
          'box-shadow': '0 10px 20px rgba(0, 0, 0, 0.15)',
        },
        '.table-header-gradient': {
          'background': 'linear-gradient(to right, #2e358b, #3d46a3)',
          'color': '#ffffff',
        },
      }
      addUtilities(newUtilities, ['responsive', 'hover'])
    }
  ],
}