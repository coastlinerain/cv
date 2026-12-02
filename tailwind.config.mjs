/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,ts,tsx,md,mdx}'],
  darkMode: ['class'],
  theme: {
    extend: {},
  },
  plugins: [require('tailwindcss-animate')],
};
