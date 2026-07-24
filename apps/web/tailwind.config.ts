import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#142018',
        canvas: '#f3f5f1',
        brand: { DEFAULT: '#137b4d', soft: '#e5f6ed', bright: '#5bedaa', dark: '#07110d' },
      },
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui'],
        mono: ['DM Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: { panel: '0 12px 35px rgba(27,45,34,.07)' },
    },
  },
  plugins: [],
} satisfies Config
