/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          burgundy: '#5B1B29',
          terracotta: '#B86544',
          'terracotta-light': '#C4622D',
          cream: '#FAF7F2',
          'cream-card': '#FFFFFF',
          'cream-border': '#EBE5DF',
          dark: '#221C1A',
          footer: '#1F1816',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};

