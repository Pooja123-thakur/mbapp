const { interFontPlugin } = require('./src/theme/interFontPlugin');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EEF3FF',
          100: '#D8E4FF',
          400: '#6A92FF',
          500: '#386EFF',
          600: '#2D5CE6',
          700: '#232323',
        },
        ink: {
          DEFAULT: '#09090B',
          muted: '#71717A',
          subtle: '#A1A1AA',
          description: '#A1A4AA',
        },
        surface: {
          card: '#FFFFFF',
          field: '#F4F4F5',
        },
      },
      borderRadius: {
        card: '28px',
        btn: '12px',
        field: '12px',
        otp: '10px',
      },
      boxShadow: {
        sheet: '0px 12px 40px rgba(15, 23, 42, 0.12)',
        soft: '0px 8px 24px rgba(15, 23, 42, 0.08)',
      },
      fontFamily: {
        sans: ['Inter_400Regular'],
      },
      fontSize: {
        display: ['28px', { lineHeight: '34px' }],
        title: ['24px', { lineHeight: '30px' }],
        lead: ['16px', { lineHeight: '24px' }],
      },
    },
  },
  plugins: [interFontPlugin],
};
