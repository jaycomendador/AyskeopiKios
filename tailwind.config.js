/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serifDisplay: ['"Bona Nova"', 'Georgia', 'serif'],
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Manrope"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: '#11100E',
        surface: '#171614',
        surfaceElevated: '#1F1D1A',
        surfaceHover: '#26231F',
        borderSubtle: '#2A2723',
        borderStrong: '#3B362F',
        inkPrimary: '#F4F1EA',
        inkSecondary: '#A8A296',
        inkMuted: '#8E887D',
        goldLight: '#E7CFA0',
        goldPrimary: '#D4B475',
        goldDeep: '#A68649',
      },
    },
  },
  plugins: [],
};
