import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { fileURLToPath } from 'node:url';

// https://astro.build/config
export default defineConfig({
  output: 'static',
  // TODO(user): replace with the real production domain once it's known. This
  // placeholder keeps `og:image`/sitemap/canonical URLs well-formed in the
  // meantime. Also update `public/robots.txt` and `public/CNAME`.
  site: 'https://your-domain.netlify.app',
  integrations: [
    react(),
    tailwind({ applyBaseStyles: false }),
    mdx(),
    sitemap({
      filter: (page) =>
        !page.includes('/secret/') && !page.includes('/Sup3r_s3Cr3T_p4G3/'),
    }),
  ],
  vite: {
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  },
});
