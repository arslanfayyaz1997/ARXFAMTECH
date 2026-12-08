
/** @type {import('tailwindcss').Config} */

export default {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],

  theme: {
    extend: {
      colors: {
        leaf: {
          50: '#F1F6F0',
          100: '#DCE9DC',
          200: '#BDD2BE',
          300: '#9DBA9E',
          400: '#789879',
          500: '#527653',
          600: '#426B47',
          700: '#3D6542',
          800: '#355E3B',
          900: '#24452A',
        },

        brand: {
          DEFAULT: '#355E3B',
          dark: '#24452A',
          mid: '#527653',
          light: '#DCE9DC',
          soft: '#F1F6F0',
        },
      },

      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },

      backgroundImage: {
        'brand-gradient':
          'linear-gradient(180deg, #355E3B 0%, #527653 25%, #789879 50%, #BDD2BE 75%, #F1F6F0 100%)',

        'brand-gradient-reverse':
          'linear-gradient(180deg, #F1F6F0 0%, #DCE9DC 30%, #789879 70%, #355E3B 100%)',
      },

      boxShadow: {
        'brand': '0 8px 30px rgba(53, 94, 59, 0.15)',
      },

      borderRadius: {
        '4xl': '2rem',
      },
    },
  },

  plugins: [],
};
