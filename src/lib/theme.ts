/**
 * The single source of truth for the Platinum palette. The CSS custom
 * properties in `src/styles/global.css` mirror these values exactly; keep the
 * two in sync. Components that need a colour programmatically (the shader
 * registry) import from here rather than hard-coding a hex.
 */
export const palette = {
  ink: '#000000',
  face: '#DDDDDD',
  faceLight: '#EEEEEE',
  highlight: '#FFFFFF',
  mid: '#CCCCCC',
  shadow: '#888888',
  shadowDeep: '#555555',
  inkMuted: '#444444',
  selection: '#000080',
  selectionFg: '#FFFFFF',
  link: '#0000CC',
  alert: '#BB0000',
  desktop: '#2A2A2A',
  ditherDark: '#1B1B1B',
  ditherLight: '#3A3A3A',
  phosphor: '#33FF66',
  crtMuted: '#3FBF66',
} as const;

export type PaletteKey = keyof typeof palette;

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
  { fg: 'ink', bg: 'face', min: 12 },
  { fg: 'inkMuted', bg: 'face', min: 7 },
  { fg: 'link', bg: 'face', min: 7 },
  { fg: 'selectionFg', bg: 'selection', min: 12 },
  { fg: 'alert', bg: 'face', min: 4.5 },
] as const satisfies ReadonlyArray<{
  fg: PaletteKey;
  bg: PaletteKey;
  min: number;
}>;
