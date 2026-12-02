import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import {
  DEFAULT_VERTEX_SOURCE,
  createProgram,
  getUniformLocation,
} from '@/lib/shader';
import { DEFAULT_DEMO_ID, SHADER_DEMOS, type ShaderDemo } from '@/lib/shaders';
import gridStaticSource from '@/styles/shaders/grid-static.glsl?raw';

const GRID_COLOR: [number, number, number] = [0, 1, 136 / 255]; // --color-accent #00ff88
const SCANLINE_INTENSITY = 0.4;

/**
 * The production default demo. `import.meta.env.DEV` is a build-time literal,
 * so in `astro build` the dev-only `SHADER_DEMOS` lookup below folds to this
 * constant, leaving the registry (and the unused `matrix-rain` / `phosphor`
 * variants) unreferenced so Rollup tree-shakes them out of the bundle.
 */
const DEFAULT_DEMO: ShaderDemo = {
  id: DEFAULT_DEMO_ID,
  label: 'Grid (static)',
  source: gridStaticSource,
};

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
};

/**
 * Above-the-fold hero island. Renders a raymarched terminal-grid shader behind
 * a Framer Motion text reveal of name/title/tagline plus an "Enter Terminal"
 * CTA. Degrades gracefully when WebGL is unavailable (e.g. jsdom, old devices):
 * the text overlay still renders, just without the shader backdrop.
 *
 * In development a key handler (`[` / `]` cycle, `d` reset) and a corner
 * indicator switch between the shader demos in `SHADER_DEMOS`; both are
 * gated by `import.meta.env.DEV` and eliminated from the production bundle.
 */
export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const reduce = Boolean(shouldReduceMotion);
  const [demoId, setDemoId] = useState(DEFAULT_DEMO_ID);

  // Resolve the active demo. The registry lookup is dev-only; in production
  // `import.meta.env.DEV` is `false`, so this folds to `DEFAULT_DEMO`.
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

    const gl = canvas.getContext('webgl') as WebGLRenderingContext | null;
    if (!gl) {
      // Graceful degradation: no WebGL — render the text overlay only.
      return;
    }

    let program: WebGLProgram;
    try {
      program = createProgram(gl, DEFAULT_VERTEX_SOURCE, activeDemo.source);
    } catch {
      // Shader compile/link failure — keep the text overlay, drop the backdrop.
      return;
    }

    const uTime = getUniformLocation(gl, program, 'uTime');
    const uResolution = getUniformLocation(gl, program, 'uResolution');
    const uGridColor = getUniformLocation(gl, program, 'uGridColor');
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
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    let rafId = 0;
    let disposed = false;
    const start = performance.now();

    const render = () => {
      if (disposed) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }

      gl.clearColor(0.039, 0.039, 0.059, 1); // --color-bg #0a0a0f
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      if (uTime) gl.uniform1f(uTime, (performance.now() - start) / 1000);
      if (uResolution) gl.uniform2f(uResolution, width, height);
      if (uGridColor) gl.uniform3f(uGridColor, ...GRID_COLOR);
      if (uScanlineIntensity)
        gl.uniform1f(uScanlineIntensity, SCANLINE_INTENSITY);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    // On `demoId` change React runs this cleanup first: cancel the RAF loop and
    // release the program + buffer, then re-runs the effect to compile the new
    // source and restart. This prevents GPU resource leaks on repeated switches.
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [activeDemo.source]);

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

  const handleEnterTerminal = () => {
    const cli = document.getElementById('cli');
    if (cli) {
      cli.scrollIntoView({ behavior: 'smooth', block: 'center' });
      cli.focus();
    }
  };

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
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background text-foreground">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      />

      <motion.div
        variants={containerVariants}
        initial={reduce ? false : 'hidden'}
        animate={reduce ? false : 'visible'}
        className={cn(
          'relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 text-center',
        )}
      >
        <motion.p
          variants={itemVariants}
          className="mb-4 font-mono text-sm text-accent"
        >
          $ whoami
        </motion.p>

        <motion.h1
          variants={itemVariants}
          className="font-sans text-5xl font-bold leading-tight tracking-tight md:text-7xl"
        >
          CoastlineRain
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="mt-4 font-mono text-lg text-muted md:text-xl"
        >
          Tech Enthusiast
        </motion.p>

        <motion.p
          variants={itemVariants}
          className="mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg"
        >
          I do things, mostly for fun or education
        </motion.p>

        <motion.button
          type="button"
          variants={itemVariants}
          onClick={handleEnterTerminal}
          className="mt-10 inline-flex items-center gap-2 rounded-md border border-accent/40 bg-accent/10 px-6 py-3 font-mono text-sm text-accent transition-colors hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Enter Terminal
        </motion.button>
      </motion.div>

      {import.meta.env.DEV && (
        <div className="pointer-events-none fixed bottom-2 left-2 z-50 select-none font-mono text-xs text-muted/70">
          demo {demoIndex + 1}/{demoCount} · {demoId}
        </div>
      )}
    </section>
  );
}
