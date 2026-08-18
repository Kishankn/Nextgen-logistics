/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#06060c',
          card: 'rgba(11, 11, 19, 0.65)',
          blue: '#00E5FF',
          purple: '#BD00FF',
          pink: '#FF0055',
          green: '#00FF66',
          yellow: '#FFD600',
          text: '#E2E8F0',
          muted: '#64748B',
          border: 'rgba(0, 229, 255, 0.2)'
        }
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        inter: ['Inter', 'sans-serif']
      },
      boxShadow: {
        'cyber-blue': '0 0 15px rgba(0, 229, 255, 0.45)',
        'cyber-purple': '0 0 15px rgba(189, 0, 255, 0.45)',
        'cyber-green': '0 0 15px rgba(0, 255, 102, 0.45)',
        'cyber-pink': '0 0 15px rgba(255, 0, 85, 0.45)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.4)'
      }
    },
  },
  plugins: [],
}
