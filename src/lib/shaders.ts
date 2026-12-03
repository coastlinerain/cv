import gridStatic from '@/styles/shaders/grid-static.glsl?raw';
import matrixRain from '@/styles/shaders/matrix-rain.glsl?raw';
import phosphor from '@/styles/shaders/phosphor.glsl?raw';

/**
 * A single selectable hero shader demo: a stable `id` used for lookup and
 * persistence, a human-readable `label` for the dev switcher UI, a `color`
 * tint (hex) fed to the fragment shader's `uGridColor` uniform, and the raw
 * GLSL fragment `source` (imported via Vite's `?raw` suffix).
 */
export interface ShaderDemo {
  id: string;
  label: string;
  color: string;
  source: string;
}

/**
 * The demo rendered by default before the user cycles to another variant.
 */
export const DEFAULT_DEMO_ID = 'grid-static';

/**
 * Tint of the production default demo (`grid-static`), shared with
 * `ShaderBackground`'s folded-away `DEFAULT_DEMO` constant so the hex lives in
 * exactly one place.
 */
export const DEFAULT_DEMO_COLOR = '#0a84ff';

/**
 * Palette base (`--color-bg`). The shader substrate, the WebGL clear color and
 * the CSS scrim all start from this value, so overscroll/edges never show a
 * lighter band over `html`'s background.
 */
export const BG_COLOR = '#0a0c14';

/**
 * The ordered set of hero shader demos available to the dev-only switcher.
 * Each entry's `source` is a fragment shader honoring the shared uniform
 * contract: `uTime`, `uResolution`, `uGridColor`, `uBgColor`,
 * `uScanlineIntensity`.
 * `color` is the per-variant tint (Aqua blue / terminal green / phosphor teal).
 */
export const SHADER_DEMOS: ShaderDemo[] = [
  {
    id: 'grid-static',
    label: 'Grid (static)',
    color: DEFAULT_DEMO_COLOR,
    source: gridStatic,
  },
  {
    id: 'matrix-rain',
    label: 'Matrix Rain',
    color: '#00ff88',
    source: matrixRain,
  },
  {
    id: 'phosphor',
    label: 'Phosphor',
    color: '#2dd4bf',
    source: phosphor,
  },
];
