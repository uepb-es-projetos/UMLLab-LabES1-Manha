/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'Consolas', 'monospace'],
      },
      colors: {
        uepb: {
          red: '#9E1B22',
          'red-hover': '#7E1218',
          'red-subtle': '#FEF2F2',
          'red-border': '#FCA5A5',
          black: '#0F172A',
          'black-soft': '#1E293B',
        },
      },
    },
  },
  plugins: [],
};
