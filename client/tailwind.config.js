/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      colors: {
        ink: '#0f172a',
        canvas: '#f5f6fb',
        accent: { DEFAULT: '#5b5bf0', dark: '#4545d6', soft: '#ecebff' },
        good: { DEFAULT: '#0f9d6b', soft: '#e0f7ee' },
        wrong: { DEFAULT: '#e5484d', soft: '#fdeaeb' },
      },
      boxShadow: { card: '0 1px 2px rgb(15 23 42 / .04), 0 12px 32px -12px rgb(15 23 42 / .12)' },
    },
  },
  plugins: [],
};
