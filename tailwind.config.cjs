/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './*.tsx', './components/**/*.{ts,tsx}', './content/**/*.ts', './data/**/*.ts'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['Consolas', '"SFMono-Regular"', 'Menlo', '"Microsoft YaHei"', 'monospace'],
        sans: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', '"Segoe UI"', 'Arial', 'sans-serif'],
      },
      colors: {
        retro: {
          bg: '#F5F0E6', surface: '#EAE1D2', paper: '#FFFCF6',
          accent: '#BF4D23', ink: '#923A1B', primary: '#923A1B',
          dark: '#2B251F', dim: '#63564A', muted: '#766758', border: '#CCBFAF',
        },
      },
      boxShadow: {
        machine: '4px 4px 0 #E4DACB',
        'machine-sm': '2px 2px 0 #E4DACB',
        pressed: 'inset 2px 2px 4px 0px rgba(0,0,0,0.1)',
      },
    },
  },
  plugins: [],
};
