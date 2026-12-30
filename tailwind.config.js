/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#10110F',
        forest: '#18271E',
        olive: '#354B39',
        ivory: '#F1EEE5',
        champagne: '#C8AE78',
        copper: '#B87954',
        sage: '#9BAC8A',
        coral: '#D76A58',
        stone: '#A7AAA0',
        ink: '#1B1D19',
        parchment: '#E9E4D8',
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(200,174,120,0.45)',
        coral: '0 0 34px -8px rgba(215,106,88,0.6)',
        sage: '0 0 34px -8px rgba(155,172,138,0.55)',
      },
      transitionTimingFunction: {
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
