/** @type {import('tailwindcss').Config} */

// Every colour is a CSS variable defined once in styles/globals.css, stored as
// RGB channels so Tailwind opacity modifiers (bg-orange/10) keep working.
const token = name => `rgb(var(--c-${name}) / <alpha-value>)`

module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: token('cream'),
        surface: token('surface'),
        fairway: token('fairway'),
        putting: token('putting'),
        gold: token('gold'),
        terracotta: token('terracotta'),
        ink: token('ink'),
        muted: token('muted'),
        line: token('line'),
        orange: {
          DEFAULT: token('orange'),
          deep: token('orange-deep'),
        },
        // Legacy names still used by pages that have not been migrated yet.
        // They point at the new tokens; delete once nothing references them.
        brand: {
          orange: token('orange'),
          cream: token('cream'),
          teal: token('fairway'),
          purple: token('fairway'),
          deepGreen: token('fairway'),
          white: '#FFFFFF',
        },
        teal: token('putting'),
        purple: token('gold'),
        // Neutral scale, warmed to sit on cream. Replaces Tailwind's cool gray.
        gray: {
          50: '#F4F2E8',
          100: '#ECEAE0',
          200: '#DDDCD1',
          300: '#C9C9BC',
          400: '#8F978D',
          500: '#687268',
          600: '#4F5A50',
          700: '#3A443B',
          800: '#2A332B',
          900: '#202720',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Fluid editorial scale: [size, { lineHeight, letterSpacing }]
        'display-xl': ['clamp(3rem, 1.6rem + 6.2vw, 7.5rem)', { lineHeight: '0.95', letterSpacing: '-0.035em' }],
        'display-lg': ['clamp(2.5rem, 1.7rem + 3.6vw, 5rem)', { lineHeight: '1', letterSpacing: '-0.03em' }],
        'display-md': ['clamp(2rem, 1.55rem + 2vw, 3.25rem)', { lineHeight: '1.05', letterSpacing: '-0.025em' }],
        'display-sm': ['clamp(1.5rem, 1.3rem + 0.9vw, 2.125rem)', { lineHeight: '1.12', letterSpacing: '-0.02em' }],
        lead: ['clamp(1.0625rem, 1rem + 0.35vw, 1.3125rem)', { lineHeight: '1.55' }],
        label: ['0.6875rem', { lineHeight: '1', letterSpacing: '0.18em' }],
      },
      spacing: {
        gutter: 'var(--gutter)',
        section: 'var(--space-section)',
        'section-sm': 'var(--space-section-sm)',
        header: 'var(--header-h)',
      },
      maxWidth: {
        site: '1440px',
        prose: '62ch',
      },
      borderRadius: {
        brand: 'var(--radius)',
      },
      boxShadow: {
        drawer: '0 0 60px rgb(32 39 32 / 0.18)',
        lift: '0 10px 24px -14px rgb(32 39 32 / 0.45)',
      },
      transitionDuration: {
        fast: '160ms',
        base: '280ms',
        reveal: '520ms',
      },
      transitionTimingFunction: {
        club: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        bump: {
          '0%, 100%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.28)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        bump: 'bump 420ms cubic-bezier(0.22, 1, 0.36, 1)',
        'fade-up': 'fade-up 280ms cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
