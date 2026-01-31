/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        telegram: {
          bg: 'var(--tg-theme-bg-color, #1a1a2e)',
          secondary: 'var(--tg-theme-secondary-bg-color, #16213e)',
          text: 'var(--tg-theme-text-color, #ffffff)',
          hint: 'var(--tg-theme-hint-color, #8b949e)',
          link: 'var(--tg-theme-link-color, #64b5f6)',
          button: 'var(--tg-theme-button-color, #3390ec)',
          buttonText: 'var(--tg-theme-button-text-color, #ffffff)',
        },
        star: {
          gold: '#FFD700',
          blue: '#4FC3F7',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
