/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'congreso': {
          'azul': '#003478',
          'oro': '#D4AF37',
          'rojo': '#C8102E',
        }
      },
      fontFamily: {
        'serif': ['Merriweather', 'Georgia', 'serif'],
      }
    },
  },
  plugins: [],
}
