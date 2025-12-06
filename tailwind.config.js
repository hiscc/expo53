/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ['./**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {},
      fontSize: {},
      screens: {
        xs: '400px',
        sm: '640px',
        md: '768px',
        lg: '1024px',
      },
      colors: {
        primary: '#16181B',
      },
      backgroundImage: {
        'primary-gradient': 'linear-gradient(to left, #8b5cf6, #ec4899, #f97316)',
      },
    },
  },
  plugins: [],
}
