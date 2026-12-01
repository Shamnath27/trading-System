/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { 50:'#eef9ff', 100:'#d8f0ff', 200:'#b9e5ff', 300:'#89d5ff', 400:'#52bcff', 500:'#2a9df4', 600:'#1480da', 700:'#0e67b4', 800:'#125a97', 900:'#154c7a' },
        accent: { DEFAULT: '#00d4aa', dark: '#00a884', light: '#33ddbb' },
        danger: { DEFAULT: '#ff4d6a', dark: '#cc2244' },
        warning: { DEFAULT: '#f59e0b', dark: '#d97706' },
        surface: { 50:'#f8fafc', 100:'#f1f5f9', 200:'#e2e8f0', 300:'#cbd5e1', 400:'#94a3b8', 500:'#64748b', 600:'#475569', 700:'#334155', 800:'#1e293b', 900:'#0f172a', 950:'#020617' },
        glass: 'rgba(15, 23, 42, 0.7)'
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'ticker': 'ticker 30s linear infinite',
      },
      keyframes: {
        slideUp: { '0%': { transform: 'translateY(10px)', opacity: 0 }, '100%': { transform: 'translateY(0)', opacity: 1 } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        ticker: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } }
      },
      backdropBlur: { xs: '2px' }
    }
  },
  plugins: []
}
