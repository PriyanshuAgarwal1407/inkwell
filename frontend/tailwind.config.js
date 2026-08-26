/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Neutral warm-charcoal ink matching paper-bg and index.css variables
        ink: {
          50: '#f7f5f2',
          100: '#ede9e3',
          200: '#dcd5cb',
          300: '#c2b8aa',
          400: '#9e9282',
          500: '#786d5f',
          600: '#544c42',
          700: '#262320',
          800: '#191715',
          900: '#12100e',
          950: '#0a0908',
        },
        // Restrained editorial accent (warm oxblood / terracotta)
        accent: {
          DEFAULT: '#8f3222',
          soft: '#f9efed',
          dark: '#6e2418',
        },
        paper: '#faf8f5',
        'paper-subtle': '#f3efe8',
        'paper-card': '#ffffff',
        'paper-line': '#e6e0d6',
        coal: '#191817',
        'coal-soft': '#44403c',
        'coal-mute': '#756e66',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Newsreader', 'Georgia', 'serif'],
        article: ['"Source Serif 4"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(25, 24, 23, 0.04), 0 4px 12px rgba(25, 24, 23, 0.03)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.28s ease-out both',
        'fade-in': 'fade-in 0.22s ease-out both',
      },
    },
  },
  plugins: [],
};