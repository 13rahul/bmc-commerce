import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#101612',
        forest: '#20382C',
        paper: '#F4F0E6',
        earth: '#A18A70',
        sage: '#465B4B',
        stone: '#D7D0C1',
        signal: '#F47721',
      },
      fontFamily: {
        display: ['Archivo', 'Arial Narrow', 'Impact', 'sans-serif'],
        body: ['Instrument Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
