/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Paleta DIGIFRUT
        primary:   '#16a34a',   // verde mercado
        secondary: '#f59e0b',   // amarillo precio
        surface:   '#1c1c1e',   // fondo oscuro
        card:      '#2c2c2e',   // card oscura
        text:      '#f5f5f5',
        muted:     '#8e8e93',
      },
    },
  },
  plugins: [],
};
