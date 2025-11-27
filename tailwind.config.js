/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
    './src/app/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        red: {
          team: '#E63946',
        },
        blue: {
          team: '#457B9D',
        },
        beige: {
          light: '#F1FAEE',
          dark: '#A8DADC',
        },
      },
    },
  },
  plugins: [],
}
