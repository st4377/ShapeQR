/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['Courier New', 'monospace'],
        display: ['Impact', 'sans-serif'],
      },
      colors: {
        brand: {
          green: '#00ffb4',
          purple: '#7c4dff',
          dark: '#06060f',
        }
      }
    },
  },
  plugins: [],
}
