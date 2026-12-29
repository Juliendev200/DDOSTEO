/**
 * Écrit un exemple de bilan avec des chiffres FICTIFS : node mesure/apercu.ts [fichier.html]
 * Passe par le même calcul et le même rendu que le vrai mail.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { nomComplet, site } from '../src/config/site.ts';
import { calculer, type Ligne } from './calcul.ts';
import { courbe } from './courbe.ts';
import { rendre } from './mail.ts';

const noms = JSON.parse(readFileSync('mesure/pages.json', 'utf8'));
const mois = '2027-12';
const visites = [41, 58, 83, 97, 124, 139, 131, 96, 188, 214, 236];
const contacts = [2, 4, 7, 9, 12, 14, 12, 8, 19, 23, 26];
const lignes: Ligne[] = visites.flatMap((n, i) => {
  const m = `2027-${String(i + 1).padStart(2, '0')}`;
  return [{ mois: m, type: 'visite', page: '', detail: '', n }, { mois: m, type: 'contact', page: '', detail: '', n: contacts[i] }];
});
const ajouter = (type: string, page: string, detail: string, n = 1) => lignes.push({ mois, type, page, detail, n });
for (const [k, n] of Object.entries({ google: 138, fiche: 71, direct: 27, doctolib: 14, sites: 8, ia: 4 })) ajouter('visite', '/', k, n);
ajouter('appareil', '', 'mobile', 186);
ajouter('appareil', '', 'ordinateur', 76);
const M = '/motifs/', B = '/blog/';
for (const [p, n] of Object.entries({
  '/': 148, [M + 'mal-de-dos-lumbago/']: 74, '/infos-pratiques/': 58, [M + 'stress-tensions/']: 52, [M + 'femmes-enceintes/']: 39, [M + 'sportifs/']: 35,
  [M + 'nourrissons-enfants/']: 31, [M + 'cervicales-torticolis/']: 28, [M + 'seniors/']: 17, [B + 'lumbago-dos-bloque-premiers-reflexes/']: 66, [B + 'tete-plate-bebe-bons-gestes/']: 24, '/le-praticien/': 41,
})) ajouter('vue', p, '', n);
// 31 contacts : chaque liste est dépliée puis associée ligne à ligne
const deplier = (o: Record<string, number>) => Object.entries(o).flatMap(([k, n]) => Array(n).fill(k) as string[]);
const lieux = deplier({ [M + 'mal-de-dos-lumbago/']: 8, '/': 7, [M + 'femmes-enceintes/']: 5, [M + 'sportifs/']: 4, '/infos-pratiques/': 3, [M + 'nourrissons-enfants/']: 2, [B + 'lumbago-dos-bloque-premiers-reflexes/']: 1, [M + 'stress-tensions/']: 1 });
const boutons = deplier({ 'barre-mobile': 13, haut: 9, bas: 5, entete: 3, pied: 1 });
const canaux = deplier({ doctolib: 22, telephone: 9 });
lieux.forEach((p, i) => ajouter('contact', p, `${canaux[(i * 7) % 31]}:${boutons[(i * 5) % 31]}`));

const bilan = calculer(mois, lignes, [9, 5, 4, 5, 3, 2, 3], noms);
const png = await courbe(bilan.historique.map((x) => x.visites));
const { objet, html, texte } = rendre(bilan, { nom: nomComplet, site: site.url, courbe: `data:image/png;base64,${Buffer.from(png).toString('base64')}`, exemple: true });
const sortie = process.argv[2] ?? 'mesure/apercu/bilan.html';
mkdirSync(dirname(sortie), { recursive: true });
writeFileSync(sortie, html);
console.log(`${objet}\n→ ${sortie} (mail ${Math.round(Buffer.byteLength(html) / 1024 - (png.length * 4) / 3 / 1024)} Ko, image ${Math.round(png.length / 1024)} Ko)\n\n${texte}`);
