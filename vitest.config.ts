import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { getViteConfig } from 'astro/config';

// Astro's `getViteConfig` adds the Astro Vite plugin so `.astro` components
// (and `astro/container`'s `astro:*` virtual modules) resolve inside Vitest.
// The React plugin is kept explicitly for the `.tsx` island tests.
export default getViteConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
