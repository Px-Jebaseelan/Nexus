/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        saas: {
          950: '#020617', // Slate 950
          900: '#010614', // Deep Navy
          800: '#0f172a', // Slate 900
          700: '#1e293b', // Slate 800
          600: '#334155', // Slate 700
          500: '#64748b', // Slate 500
          400: '#94a3b8', // Slate 400
          blue: '#2563eb', // Electric Blue
          indigo: '#4f46e5', // Indigo Accent
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'sans-serif'],
        brand: ['Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'saas-sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'saas-md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
        'saas-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
        'saas-xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
        'glass': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
      },
      backgroundImage: {
        'gradient-saas': 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
        'gradient-dark': 'linear-gradient(145deg, #010614 0%, #020617 100%)',
      }
    },
  },
  plugins: [],
}
