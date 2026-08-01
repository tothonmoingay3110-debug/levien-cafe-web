/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        levien: {
          charcoal: '#27251F',
          green: '#00704A',
          dark: '#1A1815'
        }
      },
      fontFamily: {
        heading: ['Abril Fatface', 'serif'],
        body: ['Montserrat', 'sans-serif'],
      }
    },
  },
  plugins: [],
}