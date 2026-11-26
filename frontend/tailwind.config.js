/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#0B1528',
          950: '#070D1B',
        },
        teal: {
          500: '#0D9488',
          600: '#0F766E',
          700: '#115E59',
        },
        medical: {
          surface: '#F8FAFC',
          card: '#FFFFFF',
          border: '#E2E8F0',
          accent: '#0284C7',
          success: '#10B981',
          danger: '#EF4444',
          warning: '#F59E0B'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
