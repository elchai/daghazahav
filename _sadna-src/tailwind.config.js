/** @type {import('tailwindcss').Config} */
// אותה תבנית כמו נהגון ושרגא. הצבעים: הכחול הכהה של דג הזהב ומבטא צהוב (כמו שרגא)
export default {
  content: ['./sadna/**/*.html', './webinar/**/*.html', './hatmaat-ai/**/*.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Heebo', 'Rubik', 'system-ui', 'sans-serif'] },
      colors: {
        brand: { 50: '#eff5fc', 100: '#dbe8f8', 200: '#bcd4f1', 300: '#8eb7e6', 400: '#5a93d6', 500: '#3472c4', 600: '#1f5aa8', 700: '#194a8c', 800: '#153c70', 900: '#0e274a' },
        leaf: { DEFAULT: '#10b981', light: '#d1fae5' },
        coral: { DEFAULT: '#d98a00', dark: '#8a5a00', light: '#fff3d1' },
        ink: '#12233b',
        night: { DEFAULT: '#0a1830', 2: '#0e2244', 3: '#12325e' },
        // שם הטוקן aqua נשאר מהתבנית של אתרי המוצר: זה הצהוב של הכפתורים וההדגשות
        aqua: { DEFAULT: '#ffc933', soft: '#ffe08a', ink: '#7a5200' },
      },
      keyframes: { marquee: { from: { transform: 'translate3d(-50%,0,0)' }, to: { transform: 'translate3d(0,0,0)' } }, floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } }, pulseRing: { '0%': { transform: 'scale(.9)', opacity: '.7' }, '100%': { transform: 'scale(1.6)', opacity: '0' } } },
      animation: { marquee: 'marquee 90s linear infinite', floaty: 'floaty 6s ease-in-out infinite', pulseRing: 'pulseRing 2.4s ease-out infinite' },
      boxShadow: {
        aqua: '0 0 0 1px rgba(255,201,51,.45), 0 24px 60px -18px rgba(255,201,51,.5)',
        soft: '0 10px 40px -12px rgba(2,8,20,.45)',
        lift: '0 28px 60px -18px rgba(2,8,20,.65)',
        glow: '0 0 0 1px rgba(90,147,214,.55), 0 24px 56px -16px rgba(52,114,196,.45)',
      },
    },
  },
  plugins: [],
};
