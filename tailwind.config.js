/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          base: '#F9FAFB',
          surface: '#FFFFFF',
          elevated: '#F3F4F6',
          overlay: '#E5E7EB',
        },
        accent: {
          primary: '#10B981',
          dark: '#059669',
          light: '#D1FAE5',
        },
        nudge: {
          text: '#111827',
          secondary: '#6B7280',
          muted: '#9CA3AF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-green': 'pulse-green 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        'pulse-green': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(16, 185, 129, 0.4)' },
          '50%': { boxShadow: '0 0 0 16px rgba(16, 185, 129, 0)' },
        },
      },
    },
  },
  plugins: [],
};
