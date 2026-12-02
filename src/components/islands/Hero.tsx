import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import {
  DEFAULT_VERTEX_SOURCE,
  createProgram,
  getUniformLocation,
} from '@/lib/shader';
import fragmentSource from '../../styles/shader.glsl?raw';

const GRID_COLOR: [number, number, number] = [0, 1, 136 / 255]; // --color-accent #00ff88
const SCANLINE_INTENSITY = 0.4;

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
 */
export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const reduce = Boolean(shouldReduceMotion);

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
      program = createProgram(gl, DEFAULT_VERTEX_SOURCE, fragmentSource);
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

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  const handleEnterTerminal = () => {
    const cli = document.getElementById('cli');
    if (cli) {
      cli.scrollIntoView({ behavior: 'smooth', block: 'center' });
      cli.focus();
    }
  };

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
          Your Name
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="mt-4 font-mono text-lg text-muted md:text-xl"
        >
          Software Engineer
        </motion.p>

        <motion.p
          variants={itemVariants}
          className="mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg"
        >
          I build fast, accessible things for the web — where terminal green
          meets the future.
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
    </section>
  );
}
