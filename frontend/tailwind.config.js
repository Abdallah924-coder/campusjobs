export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#050506',
        carbon: '#101114',
        smoke: '#d8d2c4',
        gold: '#d9b45f',
        violet: '#9b7cff'
      },
      boxShadow: {
        luxe: '0 24px 80px rgba(0,0,0,.45)',
        glow: '0 0 42px rgba(217,180,95,.18)'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
