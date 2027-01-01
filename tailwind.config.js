export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF4EA',
        pearl: '#FFFDF9',
        nude: '#E9D6C1',
        blush: '#DDB5A7',
        rose: '#9C4A48',
        champagne: '#C9A66B',
        gold: '#7F5E28',
        espresso: { DEFAULT: '#2A1A12', soft: '#64503F' },
      },
      fontFamily: {
        display: ['"Luxora Display"', 'Didot', '"Bodoni MT"', 'serif'],
        sans: ['"Hanken Grotesk Variable"', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
      fontSize: {
        mega: ['clamp(5.25rem, 17vw, 17rem)', { lineHeight: '0.82' }],
        title: ['clamp(2.9rem, 6.2vw, 6rem)', { lineHeight: '0.96' }],
        heading: ['clamp(2rem, 3.4vw, 3.1rem)', { lineHeight: '1.02' }],
        sub: ['clamp(1.5rem, 2vw, 1.9rem)', { lineHeight: '1.1' }],
      },
      maxWidth: { page: '84rem' },
      transitionTimingFunction: { focus: 'cubic-bezier(.2,.7,.2,1)' },
    },
  },
  plugins: [],
};
