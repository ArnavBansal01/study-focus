/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        navy: {
          900: '#080d1a',
          800: '#0d1526',
          700: '#111d35',
          600: '#162440',
          500: '#1e3054',
        },
        blue: {
          400: '#93c5fd',
          500: '#3b82f6',
          600: '#2563eb',
        },
        exam: {
          patho: '#ef4444',
          fmt: '#f59e0b',
          micro: '#10b981',
          pharma: '#8b5cf6',
        },
      },
    },
  },
  plugins: [],
};
