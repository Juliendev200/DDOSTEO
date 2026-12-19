// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site } from './src/config/site.ts';

const pagesHorsSitemap = ['/mentions-legales/', '/confidentialite/'];

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !pagesHorsSitemap.some((p) => page.endsWith(p)),
    }),
  ],
});
