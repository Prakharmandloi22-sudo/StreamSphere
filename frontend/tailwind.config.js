/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0b0e',
        surface: '#13151b',
        'surface-hover': '#1c1f28',
        primary: {
          DEFAULT: '#e50914',
          hover: '#f40612',
          glow: 'rgba(229, 9, 20, 0.4)'
        },
        accent: {
          cyan: '#00e5ff',
          purple: '#9d4edd',
          amber: '#ffb703'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
