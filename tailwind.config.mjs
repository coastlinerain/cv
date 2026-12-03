/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,ts,tsx,md,mdx}'],
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        /* Platinum semantic tokens (mirror `src/lib/theme.ts`) */
        ink: 'var(--ink)',
        face: 'var(--face)',
        'face-light': 'var(--face-light)',
        highlight: 'var(--highlight)',
        mid: 'var(--mid)',
        shadow: 'var(--shadow)',
        'shadow-deep': 'var(--shadow-deep)',
        'ink-muted': 'var(--ink-muted)',
        selection: 'var(--selection)',
        'selection-fg': 'var(--selection-fg)',
        link: 'var(--link)',
        alert: 'var(--alert)',
        desktop: 'var(--desktop)',
        'dither-dark': 'var(--dither-dark)',
        'dither-light': 'var(--dither-light)',
        phosphor: 'var(--phosphor)',
        'crt-muted': 'var(--crt-muted)',

        /* Transitional aliases — deleted in Task 11 */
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
        display: 'var(--font-display)',
        sans: 'var(--font-sans)',
        mono: 'var(--font-mono)',
      },
      /* The era has no rounded corners. One token, always zero. */
      borderRadius: {
        none: '0px',
        DEFAULT: '0px',
        sm: '0px',
        md: '0px',
        lg: '0px',
        full: '0px',
      },
      maxWidth: {
        window: 'var(--window-max)',
        prose: 'var(--prose-max)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
