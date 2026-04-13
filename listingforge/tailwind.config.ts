import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#6366f1', dark: '#4f46e5' }
      },
      keyframes: {
        // Бегущая полоска прогресс бара: 0% → 100% ширина с bounce обратно
        progress: {
          '0%':   { width: '0%', marginLeft: '0%' },
          '50%':  { width: '60%', marginLeft: '20%' },
          '100%': { width: '0%', marginLeft: '100%' }
        }
      },
      animation: {
        progress: 'progress 1.8s ease-in-out infinite'
      }
    }
  },
  plugins: []
}
export default config
