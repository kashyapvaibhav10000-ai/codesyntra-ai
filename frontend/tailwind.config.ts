import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Noto Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: '#111111',
        background: '#ffffff',
        surface: '#f4f4f4',
        border: '#dddddd',
        muted: '#555555',
      },
      borderRadius: {
        card: '12px',
        pill: '999px',
        btn: '10px',
      },
      spacing: {
        unit: '8px',
      },
    },
  },
  plugins: [],
};

export default config;
