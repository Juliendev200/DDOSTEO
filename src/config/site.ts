/**
 * TOUTES les informations du cabinet sont ici.
 * Modifier ce fichier met à jour tout le site : pages, pied de page, boutons et données structurées (JSON-LD).
 *
 * ⚠️ Données FICTIVES pour le développement. À remplacer par les vraies informations d'Alexandre.
 * Tant que `demo` vaut `true`, un bandeau « site de démonstration » s'affiche
 * et toutes les pages sont en `noindex` pour que Google n'indexe pas de fausses informations.
 */

export const site = {
  demo: true,

  /** Adresse du site en production (sans barre finale). Doit être identique à `site` dans astro.config.mjs. */
  url: 'https://www.alexandre-lefebvre-osteopathe.fr',
  /** Nom du site affiché par Google au-dessus des résultats (données WebSite). */
  nomSite: 'Alexandre Lefebvre – Ostéopathe',

  praticien: {
    prenom: 'Alexandre',
    nom: 'Lefebvre',
    titre: 'Ostéopathe D.O.',
    // À COMPLÉTER avec les vraies informations
    ecole: 'établissement de formation agréé (à compléter)',
    anneeDiplome: '2015',
    numeroRpps: 'à compléter',
    formations: [
      'Ostéopathie périnatale et pédiatrique',
      'Prise en charge du sportif',
      'Ostéopathie et personnes âgées',
    ],
  },

  cabinet: {
    nom: 'Cabinet d’ostéopathie Alexandre Lefebvre',
    rue: '12 rue des Lavandières',
    codePostal: '91710',
    ville: 'Vert-le-Petit',
    departement: 'Essonne',
    departementNumero: '91',
    region: 'Île-de-France',
    geo: { lat: 48.5512, lng: 2.3662 },
    acces: [
      'Cabinet de plain-pied, accessible aux personnes à mobilité réduite',
      'Stationnement gratuit devant le cabinet',
      'Salle d’attente avec espace pour poussette',
    ],
  },

  /** Communes voisines citées sur la page « Zone d'intervention » et dans les données structurées. */
  communes: [
    'Itteville',
    'Ballancourt-sur-Essonne',
    'Vert-le-Grand',
    'Écharcon',
    'Saint-Vrain',
    'Leudeville',
    'Fontenay-le-Vicomte',
    'Mennecy',
  ],

  telephone: { affiche: '06 39 98 42 17', international: '+33639984217' },
  email: 'contact@exemple.fr',

  rendezVous: {
    service: 'Doctolib',
    url: 'https://www.doctolib.fr/osteopathe/vert-le-petit/alexandre-lefebvre',
  },

  google: {
    // Fiche Google Business Profile et lien direct « Laisser un avis » (remplacer PLACE_ID)
    fiche: 'https://www.google.com/maps/search/?api=1&query=Alexandre+Lefebvre+Ost%C3%A9opathe+Vert-le-Petit',
    laisserAvis: 'https://search.google.com/local/writereview?placeid=PLACE_ID_A_REMPLACER',
  },

  tarifs: [
    { prestation: 'Consultation adulte', prix: 60 },
    { prestation: 'Consultation enfant et nourrisson', prix: 55 },
    { prestation: 'Femme enceinte', prix: 60 },
  ],
  duree: '45 min à 1 h',
  paiement: ['Carte bancaire', 'Espèces', 'Chèque'],

  horaires: [
    { jours: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], libelle: 'Du lundi au vendredi', ouverture: '08:30', fermeture: '19:30' },
    { jours: ['Saturday'], libelle: 'Samedi', ouverture: '09:00', fermeture: '13:00' },
  ],
} as const;

export const nomComplet = `${site.praticien.prenom} ${site.praticien.nom}`;
export const adresseLigne = `${site.cabinet.rue}, ${site.cabinet.codePostal} ${site.cabinet.ville}`;
export const itineraire = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${nomComplet} ostéopathe, ${adresseLigne}`)}`;
export const telHref = `tel:${site.telephone.international}`;
/** « 08:30 » → « 8 h 30 », « 13:00 » → « 13 h » */
export function heureFr(h: string) {
  const [hh, mm] = h.split(':');
  return `${Number(hh)} h${mm === '00' ? '' : ` ${mm}`}`;
}
export const prixMin = Math.min(...site.tarifs.map((t) => t.prix));
export const prixMax = Math.max(...site.tarifs.map((t) => t.prix));

/** Lien de prise de rendez-vous avec paramètres UTM pour savoir quel bouton a été cliqué. */
export function lienRdv(emplacement: string) {
  const u = new URL(site.rendezVous.url);
  u.searchParams.set('utm_source', 'site');
  u.searchParams.set('utm_medium', 'bouton');
  u.searchParams.set('utm_campaign', 'rendez-vous');
  u.searchParams.set('utm_content', emplacement);
  return u.href;
}
