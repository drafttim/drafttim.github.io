/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './*.tsx', './components/**/*.{ts,tsx}', './content/**/*.ts', './data/**/*.ts'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"Space Mono"', '"Noto Sans SC"', 'monospace'],
        sans: ['"Inter"', '"Noto Sans SC"', 'sans-serif'],
      },
      colors: {
        retro: {
          bg: '#F2F0E9', surface: '#E6E2D6', paper: '#FDFCF8',
          accent: '#E06C43', ink: '#A44729', primary: '#475C7A',
          dark: '#2A2A2A', dim: '#6A6A62', muted: '#8C8C8C', border: '#B0ADA5',
        },
      },
      boxShadow: {
        machine: '4px 4px 0px 0px rgba(176, 173, 165, 0.35)',
        'machine-sm': '2px 2px 0px 0px rgba(176, 173, 165, 0.35)',
        pressed: 'inset 2px 2px 4px 0px rgba(0,0,0,0.1)',
      },
    },
  },
  plugins: [],
};