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
        'warm-pink': '#FFE5EC',
        'soft-purple': '#E5DEFF',
        'gentle-blue': '#E0F4FF',
      },
    },
  },
  plugins: [],
}
