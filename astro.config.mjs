// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';
import { site } from './src/config/site.ts';
import * as donneesAvis from './src/data/avis.ts';
import { verrouMiseEnLigne } from './scripts/verifier-mise-en-ligne.mjs';

const pagesHorsSitemap = ['/mentions-legales/', '/confidentialite/'];

/**
 * Dates de modification réelles (en-tête des fichiers Markdown : `maj`, sinon `date`).
 * Les pages sans date connue n'ont pas de lastmod : Google ignore les dates approximatives.
 */
function datesDe(dossier) {
  return readdirSync(`./src/content/${dossier}`)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const entete = readFileSync(`./src/content/${dossier}/${f}`, 'utf8').split('---')[1];
      const date = (entete.match(/^maj: (\S+)/m) ?? entete.match(/^date: (\S+)/m))?.[1];
      return [`/${dossier}/${f.replace('.md', '')}/`, date];
    });
}
const articles = datesDe('blog');
const dates = new Map([...articles, ...datesDe('motifs'), ['/blog/', articles.map(([, d]) => d).sort().at(-1)]]);

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    verrouMiseEnLigne(site, donneesAvis),
    sitemap({
      filter: (page) => !pagesHorsSitemap.some((p) => page.endsWith(p)),
      serialize(item) {
        const date = dates.get(new URL(item.url).pathname);
        return date ? { ...item, lastmod: new Date(date).toISOString() } : item;
      },
    }),
  ],
});
