/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        premium: {
          gold: '#D4AF37',
          black: '#121212',
          gray: '#1E1E1E',
          accent: '#007AFF',
        }
      },
      backgroundImage: {
        'premium-gradient': 'linear-gradient(135deg, #1A1A1A 0%, #121212 100%)',
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
      }
    },
  },
  plugins: [],
}
