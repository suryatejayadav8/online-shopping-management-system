/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        cream: '#FFF9F3',
        coral: {
          DEFAULT: '#EF8954',
          hover: '#E2743D',
          light: '#F8E5D6',
        },
        navy: '#172C3A',
        muted: '#777777',
        sandborder: '#EEE7DF',
        brand: {
          50: '#FFF9F3',
          100: '#F8E5D6',
          500: '#EF8954',
          600: '#EF8954',
          700: '#E2743D',
          800: '#172C3A',
          900: '#172C3A',
        },
        accent: {
          500: '#EF8954',
          600: '#E2743D',
        },
      },
      boxShadow: {
        soft: '0 8px 30px rgba(23, 44, 58, 0.06)',
        card: '0 4px 20px rgba(23, 44, 58, 0.05)',
      },
    },
  },
  plugins: [],
};
