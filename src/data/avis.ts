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

/**
 * `date` : mois de la visite (AAAA-MM).
 * `periode` : à défaut, période de publication quand Google ne donne qu'une durée (« il y a 7 mois »).
 */
export type Avis = { auteur: string; date?: string; periode?: string; note: number; texte: string; motif?: string };

export const avis: Avis[] = [
  {
    auteur: 'Eleonore D.',
    date: '2026-09',
    note: 5,
    texte:
      'Très très bon ostéopathe. Alexandre a su être à l’écoute, il explique chaque manipulation, on se sent en confiance. Il est très professionnel et on sent qu’il aime son métier.',
  },
  {
    auteur: 'Laura L.',
    date: '2026-11',
    note: 5,
    texte:
      'Très bon ostéopathe, professionnel, à l’écoute et attentif. Il prend le temps de comprendre les douleurs et ses manipulations sont très précises. Je recommande sans hésiter !',
  },
  {
    auteur: 'SoKraa',
    date: '2026-10',
    note: 5,
    texte:
      'Très bon ostéo, à l’écoute et soucieux de bien faire. Il a répondu à toutes mes questions et m’a donné des exercices pour poursuivre mes soins. Je recommande !',
  },
  {
    auteur: 'Yanis B.',
    periode: 'printemps 2026',
    note: 5,
    motif: 'sportifs',
    texte: 'Très compétent et rassurant. Étant sportif, il a su cibler exactement le problème pour une reprise rapide. Je recommande à 100 %.',
  },
  {
    auteur: 'Alexis',
    date: '2026-12',
    note: 5,
    texte:
      'Excellent ostéopathe ! Très professionnel, à l’écoute et attentif. Il prend le temps de comprendre les douleurs et d’expliquer les manipulations. Séance efficace, avec de vrais résultats dès la sortie du cabinet. Je recommande vivement, vous pouvez y aller les yeux fermés !',
  },
];
