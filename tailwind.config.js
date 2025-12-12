/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#ec7113',
        secondary: '#221810',
        background: '#f8f7f6',
        text: '#1b130d',
      },
      fontFamily: {
        display: ['Manrope', 'sans-serif'],
      }
    },
  },
  plugins: [],
}