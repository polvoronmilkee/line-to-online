/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Cubao', 'Poppins', 'sans-serif'],
      },
          colors: {
        lto: {
          orange: '#DE6E27',   // Primary action color (buttons, highlights)
          peach:  '#FFF0E2',   // Secondary background / accents
          navy:   '#444776',   // accents / dark UI elements
          cream:  '#FBF8EF',   // Main page background
          black:  '#000000',   // High-contrast text / borders
        },
      },
    },
  },
  plugins: [],
}