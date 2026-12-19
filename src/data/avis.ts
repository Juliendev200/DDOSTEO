/**
 * ⚠️ AVIS FICTIFS pour la démonstration. Ne jamais mettre en ligne tels quels.
 *
 * À remplacer par une sélection de vrais avis Google d'Alexandre
 * (prénom + initiale du nom, texte recopié fidèlement, date de publication).
 * La note et le nombre d'avis doivent correspondre à ceux affichés sur la fiche Google.
 * Ces avis ne sont volontairement PAS balisés en données structurées :
 * Google n'affiche pas d'étoiles pour les avis publiés sur le site de l'entreprise.
 */
export const noteGoogle = { note: 4.9, nombre: 37 };

export type Avis = { auteur: string; date: string; note: number; texte: string; motif?: string };

export const avis: Avis[] = [
  {
    auteur: 'Claire M.',
    date: '2026-12-02',
    note: 5,
    motif: 'mal-de-dos-lumbago',
    texte: 'Arrivée le dos complètement bloqué un lundi matin. Explications claires, gestes doux, et des conseils pour les jours suivants. Je marchais bien mieux le lendemain.',
  },
  {
    auteur: 'Thomas R.',
    date: '2026-11-21',
    note: 5,
    motif: 'sportifs',
    texte: 'Je prépare un semi-marathon et je traînais une gêne au genou. Séance très complète, avec un vrai travail sur la hanche et la cheville. Il connaît bien la course à pied.',
  },
  {
    auteur: 'Sophie et Julien D.',
    date: '2026-11-08',
    note: 5,
    motif: 'nourrissons-enfants',
    texte: 'Consultation pour notre fille de 3 mois, avec l’accord de notre pédiatre. Très doux, il prend le temps d’expliquer chaque geste. Cabinet facile d’accès avec la poussette.',
  },
  {
    auteur: 'Martine L.',
    date: '2026-10-30',
    note: 5,
    motif: 'seniors',
    texte: 'À 74 ans, j’avais peur des manipulations. Rien de brusque, beaucoup d’écoute. Je jardine de nouveau sans avoir mal à l’épaule.',
  },
  {
    auteur: 'Nadia B.',
    date: '2026-10-12',
    note: 5,
    motif: 'femmes-enceintes',
    texte: 'Suivie pendant ma grossesse pour des douleurs au bassin. Installation confortable sur le côté, séance adaptée à chaque trimestre. Je recommande.',
  },
  {
    auteur: 'Kevin P.',
    date: '2026-09-25',
    note: 4,
    motif: 'cervicales-torticolis',
    texte: 'Torticolis carabiné au réveil. Créneau trouvé le jour même, nuque bien plus libre en sortant. Seul bémol : un peu d’attente ce jour-là.',
  },
  {
    auteur: 'Élodie F.',
    date: '2026-09-14',
    note: 5,
    motif: 'stress-tensions',
    texte: 'Période de travail très chargée, épaules et mâchoire en béton. Une vraie parenthèse, et de bons conseils de respiration à refaire chez moi.',
  },
  {
    auteur: 'Bernard G.',
    date: '2026-08-29',
    note: 5,
    motif: 'mal-de-dos-lumbago',
    texte: 'Mal de dos chronique depuis des années. Il ne promet pas de miracle mais il explique, il écoute, et les séances m’aident vraiment à garder le cap.',
  },
];
