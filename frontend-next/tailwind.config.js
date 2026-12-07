/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      colors: {
        // Eako Homes palette — intentionally different from Speranka's
        // charcoal + gold. Eako is deep forest green + leaf green + mint.
        brand: {
          DEFAULT: '#1F5F3B', // deep forest green
          dark: '#123B25',
          mid: '#2E8B57',
          light: '#4CAF72'
        },
        accent: '#3BA55D', // leaf green from the logo
        mint: '#D8EEE0',
        sage: '#EDF3EE',
        sand: '#F7F4EC',
        ink: '#182A20',
        muted: '#5C6B62',
        line: '#DCE6DE'
      },
      fontFamily: {
        heading: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 18px 40px -24px rgba(18, 59, 37, 0.45)'
      }
    }
  },
  plugins: []
}
