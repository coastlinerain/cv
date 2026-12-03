/**
 * Mock project data for the landing page Projects view.
 * Pure TypeScript — no Astro or React dependencies.
 */

/**
 * Shape of a single mock project entry.
 * @property title - Project display name.
 * @description - Short one-liner shown on the card.
 * @stack - Technology tags rendered as pills.
 * @link - External URL (GitHub, live demo, etc.).
 * @image - Optional filename in `src/assets/projects/` (e.g. "project-1.png").
 */
export interface MockProject {
  title: string;
  description: string;
  stack: string[];
  link: string;
  image?: string;
}

/**
 * Three representative projects for the landing page grid.
 * Images reference files in `src/assets/projects/`.
 */
export const MOCK_PROJECTS: MockProject[] = [
  {
    title: 'Terminal Portfolio',
    description: 'A geeky, terminal-styled personal site with shader hero, CLI easter egg, and secret Konami page.',
    stack: ['Astro 5', 'React 18', 'Tailwind', 'GLSL'],
    link: 'https://github.com/example/terminal-portfolio',
    image: 'project-1.png',
  },
  {
    title: 'Shader Playground',
    description: 'Interactive GLSL sandbox with live uniform controls, preset gallery, and exportable fragments.',
    stack: ['TypeScript', 'Vite', 'WebGL', 'WGSL'],
    link: 'https://github.com/example/shader-playground',
    image: 'project-2.png',
  },
  {
    title: 'Rust WASM Game Engine',
    description: 'Minimal 2D game runtime compiled to WebAssembly, with ECS architecture and hot-reload dev loop.',
    stack: ['Rust', 'WASM', 'WebGPU', 'ECS'],
    link: 'https://github.com/example/rust-wasm-engine',
    image: 'project-3.png',
  },
];