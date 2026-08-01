/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'levien-charcoal': '#27251F',
        'levien-green': '#00704A',
        'levien-dark': '#1a1915',
      },
    },
  },
  plugins: [],
}
