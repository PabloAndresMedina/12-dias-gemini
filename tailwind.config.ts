import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        lino: {
          DEFAULT: '#FAF5EC',
          card: '#FFFDF9',
          border: '#E4D7C5',
          soft: '#F2E8D8',
        },
        arandano: {
          DEFAULT: '#7F1D1D',
          hover: '#651616',
          soft: '#FDF2F2',
        },
        abeto: {
          DEFAULT: '#16382B',
          hover: '#0F291F',
          soft: '#ECF5F1',
        },
        laton: {
          DEFAULT: '#9A5B13',
          light: '#C98A2C',
          soft: '#FBF3E4',
        },
        tinta: {
          DEFAULT: '#1F1814',
          muted: '#594A40',
        },
      },
      fontFamily: {
        serif: ['var(--font-fraunces)', 'Georgia', 'serif'],
        sans: ['var(--font-plus-jakarta)', 'system-ui', 'sans-serif'],
        hand: ['var(--font-caveat)', 'cursive'],
      },
      boxShadow: {
        postal: '0 18px 40px -20px rgba(31, 24, 20, 0.22), 0 4px 12px -4px rgba(31, 24, 20, 0.08)',
        card: '0 10px 28px -18px rgba(31, 24, 20, 0.18), 0 2px 6px -2px rgba(31, 24, 20, 0.06)',
      },
    },
  },
  plugins: [],
};

export default config;
