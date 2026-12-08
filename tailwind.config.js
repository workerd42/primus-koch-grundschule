/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Nunito', 'sans-serif'],
      },
      colors: {
        school: {
          green:      '#6B9E23',
          greenLight: '#82BC2E',
          greenSoft:  '#F2F8E9',
          greenDark:  '#4E7516',
          greenDarker:'#3C5A11',
          gold:       '#F59E0B',
          goldSoft:   '#FEF6E6',
          blue:       '#1E56A0',
          warmBg:     '#FAFBF7',
          ink:        '#1F2937',
        },
      },
    },
  },
  plugins: [],
}
