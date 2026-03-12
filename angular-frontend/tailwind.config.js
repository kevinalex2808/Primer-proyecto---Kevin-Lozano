/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // 👈 ¡Activador del modo oscuro!
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0d9488', 
          hover: '#0f766e',   
          light: '#a7f3d0',   
        },
        surface: '#f8fafc', 
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}