/**
 * Verrou de mise en ligne.
 *  - `npm run verifier` : liste ce qui manque avant de publier.
 *  - pendant `npm run build` : si `demo` vaut `false` et qu'il manque un point obligatoire,
 *    la construction échoue, donc Cloudflare garde la version précédente en ligne.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const racine = fileURLToPath(new URL('../', import.meta.url));

// Empreintes des images provisoires « Photo à remplacer » (scripts/generer-visuels.mjs)
const provisoires = {
  'cabinet.jpg': 'f0e2c84f5e096a19',
  'facade.jpg': 'ab2c5ae2324b9b06',
  'portrait.jpg': '747470787402df2d',
  'seance.jpg': '88a732fb2179744d',
};
const traces = /à compléter|exemple\.fr|A_REMPLACER|Photo à remplacer|lorem ipsum/i;

/** @returns {{ bloquants: string[], conseils: string[] }} */
export function controler(site, donneesAvis, maintenant = new Date()) {
  const bloquants = [];
  const conseils = [];
  if (!site.valide.textesRelus) bloquants.push('Textes : Alexandre doit les relire (valide.textesRelus).');
  if (!site.valide.horairesConfirmes) bloquants.push('Horaires des deux cabinets : à confirmer, ils se chevauchent le lundi et le mardi (valide.horairesConfirmes).');
  if (!site.valide.adresseAntonyConfirmee) bloquants.push('Adresse d’Antony : « Avenue » ou « Rue » de la Providence (valide.adresseAntonyConfirmee).');
  if (!/^\S+@\S+\.\S+$/.test(site.email)) bloquants.push('Adresse e-mail du cabinet manquante (email).');
  if (!/^\d{3} \d{3} \d{3} \d{5}$/.test(site.legal.siret)) bloquants.push('SIRET manquant ou mal écrit (legal.siret).');
  if (!/^\d{11}$/.test(site.praticien.numeroRpps)) bloquants.push('Numéro RPPS manquant ou mal écrit (praticien.numeroRpps).');
  for (const [nom, empreinte] of Object.entries(provisoires)) {
    const reelle = createHash('sha256').update(readFileSync(join(racine, 'src/assets/photos', nom))).digest('hex');
    if (reelle.startsWith(empreinte)) bloquants.push(`Photo provisoire à remplacer : src/assets/photos/${nom}`);
  }
  const jour = maintenant.toISOString().slice(0, 10);
  for (const f of readdirSync(join(racine, 'src/content/blog')).filter((f) => f.endsWith('.md'))) {
    const date = readFileSync(join(racine, 'src/content/blog', f), 'utf8').match(/^date: (\S+)/m)?.[1];
    if (date > jour) bloquants.push(`Article daté dans le futur (${date}) : ${f}`);
  }

  if (!donneesAvis.avis.length) conseils.push('Aucun avis recopié : seule la note Google s’affiche (src/data/avis.ts).');
  if (!site.legal.mediateur) conseils.push('Pas de médiateur de la consommation : rubrique absente des mentions légales (legal.mediateur).');
  if (!site.duree) conseils.push('Durée de séance inconnue : elle n’est pas affichée (duree).');
  const age = (maintenant - new Date(donneesAvis.noteGoogle.releve)) / 86_400_000;
  if (age > 60) conseils.push(`Note Google relevée il y a ${Math.round(age)} jours : à actualiser (src/data/avis.ts).`);
  return { bloquants, conseils };
}

/** Cherche dans les pages construites un texte provisoire oublié. */
export function chercherTraces(dossier) {
  return readdirSync(dossier, { recursive: true })
    .filter((f) => /\.(html|xml|txt)$/.test(f))
    .flatMap((f) => {
      const texte = readFileSync(join(dossier, f), 'utf8').replace(/\u202f/g, ' ');
      const trouve = texte.match(traces);
      return trouve ? [`Texte provisoire « ${trouve[0]} » dans ${f}`] : [];
    });
}

export function rapport({ bloquants, conseils }) {
  return [
    bloquants.length ? `Il reste ${bloquants.length} point(s) obligatoire(s) avant la mise en ligne :` : 'Aucun point obligatoire en attente.',
    ...bloquants.map((b) => `  ✗ ${b}`),
    ...(conseils.length ? ['À améliorer, sans bloquer :', ...conseils.map((c) => `  · ${c}`)] : []),
  ].join('\n');
}

/** Intégration Astro : branche le verrou sur la construction du site. */
export function verrouMiseEnLigne(site, donneesAvis) {
  return {
    name: 'verrou-mise-en-ligne',
    hooks: {
      'astro:build:start': ({ logger }) => {
        const etat = controler(site, donneesAvis);
        if (site.demo) logger.info(`Site en préparation (noindex). ${etat.bloquants.length} point(s) à régler avant publication : npm run verifier`);
        else if (etat.bloquants.length) throw new Error(`Mise en ligne bloquée.\n${rapport(etat)}`);
      },
      'astro:build:done': ({ dir }) => {
        if (site.demo) return;
        const restes = chercherTraces(fileURLToPath(dir));
        if (restes.length) throw new Error(`Mise en ligne bloquée.\n${restes.map((r) => `  ✗ ${r}`).join('\n')}`);
      },
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { site } = await import('../src/config/site.ts');
  const donneesAvis = await import('../src/data/avis.ts');
  const etat = controler(site, donneesAvis);
  console.log(rapport(etat));
  process.exitCode = etat.bloquants.length ? 1 : 0;
}
