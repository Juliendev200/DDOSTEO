// Écrit mesure/pages.json : adresse de chaque page → nom lisible dans le bilan. Lancé avant l'aperçu et le déploiement.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const noms = {
  '/': 'Accueil', '/motifs/': 'Liste des motifs', '/blog/': 'Liste des conseils', '/le-praticien/': 'Le praticien',
  '/infos-pratiques/': 'Infos pratiques', '/zone-intervention/': 'Communes desservies', '/cabinet-antony/': 'Cabinet d’Antony',
  '/mentions-legales/': 'Mentions légales', '/confidentialite/': 'Confidentialité',
};
for (const [dossier, champ] of [['motifs', 'nom'], ['blog', 'title']])
  for (const f of readdirSync(`src/content/${dossier}`).filter((f) => f.endsWith('.md')))
    noms[`/${dossier}/${f.slice(0, -3)}/`] = JSON.parse(readFileSync(`src/content/${dossier}/${f}`, 'utf8').match(new RegExp(`^${champ}: (".*")$`, 'm'))[1]);
writeFileSync('mesure/pages.json', JSON.stringify(noms, null, 2) + '\n');
