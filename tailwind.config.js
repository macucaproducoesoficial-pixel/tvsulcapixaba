/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Paleta extraída da logo (laranja-vermelho-dourado)
        brand: {
          orange:    '#F97316', // laranja principal da logo
          red:       '#EF4444', // vermelho da logo
          gold:      '#F59E0B', // dourado da logo
          dark:      '#111111',
          navy:      '#0F172A',
          'orange-dark': '#C2570A',
          'red-dark':    '#B91C1C',
        },
        portal: {
          bg:       '#F8F8F6',
          card:     '#FFFFFF',
          border:   '#E5E5E0',
          muted:    '#6B7280',
          text:     '#111827',
          'text-2': '#374151',
          accent:   '#F97316',
          'ticker-bg': '#1a1a1a',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-merriweather)', 'Georgia', 'serif'],
        headline: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      animation: {
        ticker:     'ticker 40s linear infinite',
        'fade-in':  'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        pulse:      'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
        blink:      'blink 1.2s step-end infinite',
      },
      keyframes: {
        ticker: {
          '0%':   { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { transform: 'translateY(12px)', opacity: '0' },
          to:   { transform: 'translateY(0)',    opacity: '1' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0' },
        },
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: '72ch',
            color: '#111827',
            a: { color: '#F97316', textDecoration: 'underline' },
            h2: { fontWeight: '700', marginTop: '2em' },
            h3: { fontWeight: '600' },
            img: { borderRadius: '8px' },
          },
        },
      },
    },
  },
  plugins: [],
};
