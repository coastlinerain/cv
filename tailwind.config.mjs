/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,ts,tsx,md,mdx}'],
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-bg)',
        elevated: 'var(--color-bg-elevated)',
        'bg-elevated': 'var(--color-bg-elevated)',
        foreground: 'var(--color-fg)',
        fg: 'var(--color-fg)',
        muted: 'var(--color-fg-muted)',
        subtle: 'var(--color-fg-subtle)',
        accent: 'var(--color-accent)',
        'accent-hover': 'var(--color-accent-hover)',
        'accent-dim': 'var(--color-accent-dim)',
        'accent-bg': 'var(--color-accent-bg)',
        warning: 'var(--color-warning)',
        amber: 'var(--color-amber)',
        border: 'var(--color-border)',
        'border-hover': 'var(--color-border-hover)',
        error: 'var(--color-error)',
        success: 'var(--color-success)',
        glass: 'var(--color-glass)',
      },
      backdropBlur: {
        glass: '12px',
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
