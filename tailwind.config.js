/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html",
  ],
  theme: {
    extend: {
      fontFamily: {
        sporty: ['"Exo 2"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}