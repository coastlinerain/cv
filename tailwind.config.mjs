/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,ts,tsx,md,mdx}'],
  theme: {
    extend: {
      colors: {
        /* Workbench semantic tokens (mirror `src/lib/theme.ts`) */
        desktop: 'var(--desktop)',
        'desktop-band': 'var(--desktop-band)',
        'desktop-deep': 'var(--desktop-deep)',
        'desktop-ink': 'var(--desktop-ink)',
        paper: 'var(--paper)',
        chrome: 'var(--chrome)',
        'chrome-deep': 'var(--chrome-deep)',
        ink: 'var(--ink)',
        'ink-muted': 'var(--ink-muted)',
        rule: 'var(--rule)',
        amber: 'var(--amber)',
        'amber-text': 'var(--amber-text)',
        selection: 'var(--selection)',
        'selection-fg': 'var(--selection-fg)',
        link: 'var(--link)',
        alert: 'var(--alert)',
        phosphor: 'var(--phosphor)',
        'crt-muted': 'var(--crt-muted)',
        'crt-bg': 'var(--crt-bg)',
        /* Transitional Platinum aliases — removed with the CSS aliases. */
        face: 'var(--face)',
        'face-light': 'var(--face-light)',
        highlight: 'var(--highlight)',
        mid: 'var(--mid)',
        shadow: 'var(--shadow)',
        'shadow-deep': 'var(--shadow-deep)',
        'dither-dark': 'var(--dither-dark)',
        'dither-light': 'var(--dither-light)',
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
  plugins: [],
};
