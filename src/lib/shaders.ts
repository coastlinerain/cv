import platinum from '@/styles/shaders/platinum.glsl?raw';
import { palette } from './theme';

/**
 * A selectable desktop variant. All variants share one fragment source; only
 * the ordered-dither cell size changes.
 */
export interface ShaderDemo {
  id: string;
  label: string;
  /** Bayer matrix size in device pixels: 2, 4, or 8. */
  ditherSize: number;
  /** Raw GLSL fragment source (imported via Vite's `?raw`). */
  source: string;
}

/** The variant rendered by default. */
export const DEFAULT_DEMO_ID = 'platinum';

/** Clear colour / substrate, matching `html`'s desktop base. */
export const BG_COLOR = palette.desktop;

/** The two grays the ordered dither mixes between. */
export const DITHER_DARK = palette.ditherDark;
export const DITHER_LIGHT = palette.ditherLight;

/** Scanline tint. */
export const PHOSPHOR = palette.phosphor;

export const SHADER_DEMOS: ShaderDemo[] = [
  { id: 'platinum', label: 'Platinum', ditherSize: 4, source: platinum },
  { id: 'coarse', label: 'Coarse dither', ditherSize: 2, source: platinum },
  { id: 'fine', label: 'Fine dither', ditherSize: 8, source: platinum },
];
