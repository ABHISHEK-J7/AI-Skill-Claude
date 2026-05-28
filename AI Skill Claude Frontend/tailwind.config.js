/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Claude / Anthropic brand palette
        claude: {
          crail: '#D97757',      // primary Claude orange/copper
          crailDark: '#B5604A',
          crailLight: '#E89A82',
          cream: '#F5F4EE',      // background warm cream
          paper: '#FAF9F5',      // lighter cream
          manilla: '#EBDBBC',    // accent tan
          slate: '#262625',      // dark surface
          ink: '#1A1A19',        // darker text
          text: '#141413',
          subtle: '#6B6B68',
          border: '#E5E2D6',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['"Source Serif Pro"', 'Georgia', 'serif'],
      },
      boxShadow: {
        claude: '0 1px 3px rgba(20,20,19,0.06), 0 1px 2px rgba(20,20,19,0.04)',
        claudeLg: '0 10px 30px -10px rgba(217,119,87,0.25)',
      },
    },
  },
  plugins: [],
};
