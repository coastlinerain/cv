/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,ts,tsx,md,mdx}'],
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-bg)',
        elevated: 'var(--color-bg-elevated)',
        foreground: 'var(--color-fg)',
        muted: 'var(--color-fg-muted)',
        subtle: 'var(--color-fg-subtle)',
        accent: 'var(--color-accent)',
        'accent-dim': 'var(--color-accent-dim)',
        'accent-bg': 'var(--color-accent-bg)',
        amber: 'var(--color-amber)',
        border: 'var(--color-border)',
        'border-hover': 'var(--color-border-hover)',
        error: 'var(--color-error)',
      },
      fontFamily: {
        mono: 'var(--font-mono)',
        sans: 'var(--font-sans)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        full: 'var(--radius-full)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
