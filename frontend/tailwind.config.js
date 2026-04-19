/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        flipkartBlue: '#2874f0',
        flipkartYellow: '#ffe11b',
        flipkartGray: '#f1f3f6'
      }
    },
  },
  plugins: [],
}
