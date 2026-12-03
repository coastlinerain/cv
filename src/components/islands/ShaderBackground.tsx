import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  DEFAULT_VERTEX_SOURCE,
  createProgram,
  getUniformLocation,
} from '@/lib/shader';
import {
  BG_COLOR,
  DEFAULT_DEMO_COLOR,
  DEFAULT_DEMO_ID,
  SHADER_DEMOS,
  type ShaderDemo,
} from '@/lib/shaders';
import gridStaticSource from '@/styles/shaders/grid-static.glsl?raw';

const SCANLINE_INTENSITY = 0.4;
const MAX_DPR = 2;
const MOBILE_MAX_DPR = 1.5;
const MOBILE_BREAKPOINT = 768;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Production default demo. `import.meta.env.DEV` is a build-time literal, so
 * the `SHADER_DEMOS` lookup below folds away in `astro build`; keeping this
 * constant here mirrors `SHADER_DEMOS[0]` and lets Rollup tree-shake the
 * matrix/phosphor sources out of the production bundle.
 */
const DEFAULT_DEMO: ShaderDemo = {
  id: DEFAULT_DEMO_ID,
  label: 'Grid (static)',
  color: DEFAULT_DEMO_COLOR,
  source: gridStaticSource,
};

/**
 * Converts a `#rrggbb` hex color to normalized RGB for a `vec3` uniform.
 * Falls back to white for malformed input so the shader still draws.
 */
function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace('#', '');
  const parsed = Number.parseInt(value, 16);
  if (value.length !== 6 || Number.isNaN(parsed)) return [1, 1, 1];
  return [
    ((parsed >> 16) & 0xff) / 255,
    ((parsed >> 8) & 0xff) / 255,
    (parsed & 0xff) / 255,
  ];
}

// Palette base as normalized RGB: the WebGL clear color *and* the `uBgColor`
// substrate uniform, so the canvas never flashes white and the shader's empty
// pixels match `html`'s background on rubber-band overscroll.
const BG_COLOR_RGB = hexToRgb(BG_COLOR);

function supportsReducedMotionQuery(): boolean {
  return (
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  );
}

function subscribeToReducedMotion(onChange: () => void): () => void {
  if (!supportsReducedMotionQuery()) return () => {};
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function getReducedMotionSnapshot(): boolean {
  return supportsReducedMotionQuery()
    ? window.matchMedia(REDUCED_MOTION_QUERY).matches
    : false;
}

/**
 * Local `prefers-reduced-motion` hook backed by `matchMedia` (no Framer Motion
 * import: the background is plain WebGL and should stay lightweight). The
 * server snapshot is `false`; React re-renders after hydration if the client
 * prefers reduced motion, without a hydration mismatch.
 */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );
}

/**
 * Fixed, full-viewport WebGL background rendered on every route. Compiles the
 * active shader demo and animates it with `requestAnimationFrame`.
 *
 * Adaptive/graceful:
 * - pauses the RAF loop while `document.hidden`;
 * - draws a single static frame when the user prefers reduced motion;
 * - caps the device pixel ratio (2, or 1.5 on small screens);
 * - renders just the empty (decorative) canvas when WebGL or shader
 *   compilation is unavailable, never throwing.
 *
 * In development `[` / `]` cycle the demos and `d` resets to the default; the
 * switcher and its corner indicator are dead-code-eliminated in production.
 */
export default function ShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();
  const [demoId, setDemoId] = useState(DEFAULT_DEMO_ID);

  // Resolve the active demo. In production `import.meta.env.DEV` is `false`,
  // so this folds to `DEFAULT_DEMO` and the registry stays unreferenced.
  let activeDemo: ShaderDemo;
  if (import.meta.env.DEV) {
    activeDemo =
      SHADER_DEMOS.find((demo) => demo.id === demoId) ?? SHADER_DEMOS[0];
  } else {
    activeDemo = DEFAULT_DEMO;
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl');
    if (!gl) {
      if (import.meta.env.DEV) {
        console.warn(
          '[ShaderBackground] WebGL unavailable; rendering without shader.',
        );
      }
      return;
    }

    let program: WebGLProgram;
    try {
      program = createProgram(gl, DEFAULT_VERTEX_SOURCE, activeDemo.source);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn(
          '[ShaderBackground] Shader compile failed; skipping.',
          error,
        );
      }
      return;
    }

    const uTime = getUniformLocation(gl, program, 'uTime');
    const uResolution = getUniformLocation(gl, program, 'uResolution');
    const uGridColor = getUniformLocation(gl, program, 'uGridColor');
    const uBgColor = getUniformLocation(gl, program, 'uBgColor');
    const uScanlineIntensity = getUniformLocation(
      gl,
      program,
      'uScanlineIntensity',
    );

    // Fullscreen quad (two triangles) in clip space.
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const aPosition = gl.getAttribLocation(program, 'aPosition');
    if (aPosition >= 0) {
      gl.enableVertexAttribArray(aPosition);
      gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);
    }

    const gridColor = hexToRgb(activeDemo.color);
    let elapsedMs = 0;
    let lastTimestamp: number | null = null;
    let rafId = 0;
    let running = false;
    let disposed = false;

    const drawFrame = (timeSeconds: number) => {
      const maxDpr =
        window.innerWidth < MOBILE_BREAKPOINT ? MOBILE_MAX_DPR : MAX_DPR;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }

      gl.clearColor(BG_COLOR_RGB[0], BG_COLOR_RGB[1], BG_COLOR_RGB[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      if (uTime) gl.uniform1f(uTime, timeSeconds);
      if (uResolution) gl.uniform2f(uResolution, width, height);
      if (uGridColor)
        gl.uniform3f(uGridColor, gridColor[0], gridColor[1], gridColor[2]);
      if (uBgColor)
        gl.uniform3f(
          uBgColor,
          BG_COLOR_RGB[0],
          BG_COLOR_RGB[1],
          BG_COLOR_RGB[2],
        );
      if (uScanlineIntensity)
        gl.uniform1f(uScanlineIntensity, SCANLINE_INTENSITY);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const tick = (timestamp: number) => {
      if (disposed) return;
      if (lastTimestamp !== null) elapsedMs += timestamp - lastTimestamp;
      lastTimestamp = timestamp;
      drawFrame(elapsedMs / 1000);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (disposed || running) return;
      running = true;
      lastTimestamp = null;
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      running = false;
      lastTimestamp = null;
      cancelAnimationFrame(rafId);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    // Reduced motion or a tab that is already hidden: draw once, don't animate.
    const handleResize = () => drawFrame(elapsedMs / 1000);

    if (reduceMotion) {
      drawFrame(0);
      window.addEventListener('resize', handleResize);
    } else {
      document.addEventListener('visibilitychange', handleVisibilityChange);
      if (document.hidden) drawFrame(0);
      else startLoop();
    }

    // On `demoId`/tint/reduced-motion change React runs this cleanup first,
    // releasing the program + buffer before the effect recompiles.
    return () => {
      disposed = true;
      stopLoop();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [activeDemo.source, activeDemo.color, reduceMotion]);

  // Dev-only demo switcher: `[` previous, `]` next, `d` reset to default.
  // Gated by `import.meta.env.DEV` so the listener is dead-code-eliminated.
  useEffect(() => {
    if (!import.meta.env.DEV) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const currentIndex = SHADER_DEMOS.findIndex((demo) => demo.id === demoId);

      if (event.key === '[') {
        const prev =
          SHADER_DEMOS[
            (currentIndex - 1 + SHADER_DEMOS.length) % SHADER_DEMOS.length
          ];
        setDemoId(prev.id);
      } else if (event.key === ']') {
        const next = SHADER_DEMOS[(currentIndex + 1) % SHADER_DEMOS.length];
        setDemoId(next.id);
      } else if (event.key === 'd') {
        setDemoId(DEFAULT_DEMO_ID);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [demoId]);

  // Dev-only indicator data, gated so `SHADER_DEMOS` stays unreferenced in prod.
  let demoIndex = 0;
  let demoCount = 1;
  if (import.meta.env.DEV) {
    demoIndex = Math.max(
      0,
      SHADER_DEMOS.findIndex((demo) => demo.id === demoId),
    );
    demoCount = SHADER_DEMOS.length;
  }

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
      />
      {import.meta.env.DEV && (
        <div className="pointer-events-none fixed bottom-2 left-2 z-50 select-none font-mono text-xs text-muted opacity-70">
          demo {demoIndex + 1}/{demoCount} · {demoId}
        </div>
      )}
    </>
  );
}
