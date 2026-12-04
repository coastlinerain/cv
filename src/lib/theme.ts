/**
 * The single source of truth for the Workbench palette. The CSS custom
 * properties in `src/styles/global.css` mirror these values exactly; keep the
 * two in sync. Components that need a colour programmatically import from
 * here rather than hard-coding a hex.
 */
export const palette = {
  desktop: '#0B4FA8',
  desktopBand: '#0A4A9F',
  desktopDeep: '#083A7C',
  desktopInk: '#FFFFFF',
  paper: '#FFFFFF',
  chrome: '#F2F2F2',
  chromeDeep: '#C9C9C9',
  ink: '#16181A',
  inkMuted: '#5A5F66',
  rule: '#D8D8D4',
  amber: '#E8750A',
  amberText: '#B45309',
  selection: '#0B4FA8',
  selectionFg: '#FFFFFF',
  link: '#0B4FA8',
  alert: '#B42318',
  phosphor: '#33FF66',
  crtMuted: '#3FBF66',
  crtBg: '#000000',
  /* Transitional: only the Platinum shader reads these; removed in Task 5. */
  ditherDark: '#1B1B1B',
  ditherLight: '#3A3A3A',
} as const;

export type PaletteKey = keyof typeof palette;

/**
 * Colours that may only be painted as fills, borders, or icon detail. They are
 * never allowed to carry text: `amber` is 2.59:1 on the desktop.
 */
export const DECOR_ONLY = ['amber'] as const satisfies readonly PaletteKey[];

/** Chrome corner radius. Must stay 0 — the era has no rounded corners. */
export const RADIUS = 0;

const HEX_PATTERN = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;

/**
 * WCAG 2.x relative luminance of an sRGB `#rrggbb` colour.
 *
 * @throws {Error} when the input is not a 6-digit hex colour.
 */
export function relativeLuminance(hex: string): number {
  const match = HEX_PATTERN.exec(hex);
  if (!match) {
    throw new Error(`invalid hex: ${hex}`);
  }

  const [r, g, b] = match.slice(1).map((channel) => {
    const value = Number.parseInt(channel, 16) / 255;
    return value <= 0.03928
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two `#rrggbb` colours. Symmetric. */
export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Every contrast pair the design system promises, with its WCAG AA minimum.
 * Asserted by `theme.test.ts` so a future palette retune cannot silently
 * break readability.
 */
export const CONTRAST_REQUIREMENTS = [
  { fg: 'ink', bg: 'paper', min: 12 },
  { fg: 'ink', bg: 'chrome', min: 12 },
  { fg: 'inkMuted', bg: 'paper', min: 4.5 },
  { fg: 'inkMuted', bg: 'chrome', min: 4.5 },
  { fg: 'desktopInk', bg: 'desktop', min: 4.5 },
  { fg: 'desktopInk', bg: 'desktopDeep', min: 4.5 },
  { fg: 'amberText', bg: 'paper', min: 4.5 },
  { fg: 'selectionFg', bg: 'selection', min: 4.5 },
  { fg: 'alert', bg: 'paper', min: 4.5 },
  { fg: 'phosphor', bg: 'crtBg', min: 7 },
] as const satisfies ReadonlyArray<{
  fg: PaletteKey;
  bg: PaletteKey;
  min: number;
}>;
