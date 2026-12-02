import gridStatic from '@/styles/shaders/grid-static.glsl?raw';
import matrixRain from '@/styles/shaders/matrix-rain.glsl?raw';
import phosphor from '@/styles/shaders/phosphor.glsl?raw';

/**
 * A single selectable hero shader demo: a stable `id` used for lookup and
 * persistence, a human-readable `label` for the dev switcher UI, and the raw
 * GLSL fragment `source` (imported via Vite's `?raw` suffix).
 */
export interface ShaderDemo {
  id: string;
  label: string;
  source: string;
}

/**
 * The demo rendered by default before the user cycles to another variant.
 */
export const DEFAULT_DEMO_ID = 'grid-static';

/**
 * The ordered set of hero shader demos available to the dev-only switcher.
 * Each entry's `source` is a fragment shader honoring the shared uniform
 * contract: `uTime`, `uResolution`, `uGridColor`, `uScanlineIntensity`.
 */
export const SHADER_DEMOS: ShaderDemo[] = [
  { id: 'grid-static', label: 'Grid (static)', source: gridStatic },
  { id: 'matrix-rain', label: 'Matrix Rain', source: matrixRain },
  { id: 'phosphor', label: 'Phosphor', source: phosphor },
];
