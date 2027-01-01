/**
 * Avis Google du cabinet de Vert-le-Petit.
 *
 * `noteGoogle` : note et nombre d'avis relevés sur la fiche Google, avec la date du relevé (affichée sur le site).
 * `avis` : une sélection de VRAIS avis, à remplir par Julien ou Alexandre
 * (prénom + initiale du nom, texte recopié fidèlement, mois de la visite indiqué par Google : « Visité en… »). Tant que la liste
 * est vide, le site affiche seulement la note et le lien vers Google. Ne jamais inventer d'avis.
 *
 * Exemple :
 *   { auteur: 'Prénom N.', date: '2026-12', note: 5, motif: 'mal-de-dos-lumbago', texte: '…' },
 *
 * Les avis ne sont volontairement PAS balisés en données structurées :
 * Google n'affiche pas d'étoiles pour les avis publiés sur le site de l'entreprise.
 * Les notes des deux cabinets ne s'additionnent pas : ce sont deux fiches distinctes.
 */
export const noteGoogle = { note: 5, nombre: 26, releve: '2027-01-01' };
export const noteGoogleAntony = { note: 5, nombre: 34, releve: '2027-01-01' };

export type Avis = { auteur: string; date: string; note: number; texte: string; motif?: string };

export const avis: Avis[] = [];
