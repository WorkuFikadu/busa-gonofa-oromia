/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gadaa: {
          red: '#c91c22',
          redDark: '#991216',
          black: '#121212',
          white: '#ffffff',
          gold: '#e6a117',
          goldDark: '#b87c0a',
          green: '#0d6b3e',
          greenDark: '#08482a',
          greenLight: '#169356',
          purple: '#6b21a8',
          purpleDark: '#4c1d95',
          purpleLight: '#9333ea',
          purpleDeep: '#2e1065',
        },
        oromia: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#0d6b3e',
          900: '#08482a',
          950: '#042716',
        },
        regPurple: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7e22ce',
          800: '#6b21a8',
          900: '#581c87',
          950: '#3b0764',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        oromo: ['Noto Sans', 'Segoe UI', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-gentle': 'bounce 2s infinite',
        'float-slow': 'floatSlow 7s ease-in-out infinite',
        'gradient-x': 'gradientX 8s ease infinite',
        'ken-burns': 'kenBurns 24s ease-in-out infinite alternate',
        'ken-burns-alt': 'kenBurnsAlt 26s ease-in-out infinite alternate',
        'flag-wave': 'flagWave 6s ease-in-out infinite',
        'drift-orb': 'driftOrb 14s ease-in-out infinite alternate',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        gradientX: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        kenBurns: {
          '0%': { transform: 'scale(1) translate3d(0, 0, 0)' },
          '50%': { transform: 'scale(1.09) translate3d(-1.5%, -1%, 0)' },
          '100%': { transform: 'scale(1.05) translate3d(1%, 0.5%, 0)' },
        },
        kenBurnsAlt: {
          '0%': { transform: 'scale(1.06) translate3d(1%, 0, 0)' },
          '50%': { transform: 'scale(1) translate3d(-1%, 1%, 0)' },
          '100%': { transform: 'scale(1.1) translate3d(0.5%, -1%, 0)' },
        },
        flagWave: {
          '0%, 100%': { transform: 'skewY(0deg) scaleX(1)' },
          '50%': { transform: 'skewY(-1.2deg) scaleX(1.02)' },
        },
        driftOrb: {
          '0%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '100%': { transform: 'translate3d(28px, -22px, 0) scale(1.08)' },
        },
      }
    },
  },
  plugins: [],
}
