/**
 * TOUTES les informations du cabinet sont ici.
 * Modifier ce fichier met à jour tout le site : pages, pied de page, boutons et données structurées (JSON-LD).
 *
 * Informations relevées sur la page Doctolib d'Alexandre et sur ses deux fiches Google le 31/12/2026,
 * puis corrigées avec ses réponses du 01/01/2027 (horaires d'Antony, adresse, e-mail).
 * Ce qui n'est pas encore connu est laissé vide ('') : le site ne l'affiche pas, et
 * `npm run verifier` en donne la liste. Tant qu'il manque un point obligatoire,
 * le site refuse de se construire avec `demo: false` (voir scripts/verifier-mise-en-ligne.mjs).
 */

export const site = {
  /** `true` : bandeau « site en préparation », toutes les pages en `noindex`, aucune mesure d'audience. */
  demo: true,

  /**
   * Points qu'aucun contrôle automatique ne peut vérifier.
   * Passer à `true` uniquement quand Alexandre a confirmé.
   */
  valide: {
    /** Alexandre a relu tous les textes (pages, motifs, articles, parcours). */
    textesRelus: false,
    /** Horaires des deux cabinets, confirmés le 01/01/2027 (Doctolib et Google sont à corriger pour Antony). */
    horairesConfirmes: true,
    /** Adresse d'Antony : « Avenue », confirmée le 01/01/2027 (la fiche Google écrit « Rue », à corriger). */
    adresseAntonyConfirmee: true,
  },

  /** Adresse du site en production (sans barre finale), reprise par astro.config.mjs. */
  url: 'https://www.alexandrelefebvre-osteopathe.fr',
  /** Nom du site affiché par Google au-dessus des résultats (données WebSite). */
  nomSite: 'Alexandre Lefebvre – Ostéopathe',

  praticien: {
    prenom: 'Alexandre',
    nom: 'Lefebvre',
    titre: 'Ostéopathe D.O.',
    ecole: 'Ostéobio',
    anneeDiplome: '2022',
    numeroRpps: '10010373107',
    formations: [
      'Prise en charge ostéopathique des enfants de 2 à 7 ans (Ostéobio, 2025)',
      'Améliorer les systèmes circulatoires, lymphatiques et sanguins, par la thérapie manuelle (Ostéobio, 2025)',
    ],
    langues: ['français', 'anglais', 'espagnol'],
  },

  /** Mentions légales. */
  legal: {
    siret: '917 570 988 00019',
    /** Adresse de l'entreprise, liée au SIRET (différente des deux cabinets). */
    siege: '59 Rue Adolphe Pajeaud, 92160 Antony',
    /** Médiateur de la consommation (nom, adresse, site). Vide : la rubrique n'est pas affichée. Alexandre n'en a pas (31/12/2026). */
    mediateur: '',
    hebergeur: 'Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis, téléphone : +1 650 319 8930',
  },

  /** Cabinet PRINCIPAL : le seul cité dans les titres, les pages motifs et les données structurées communes. */
  cabinet: {
    /** Même nom que sur la fiche Google : Google compare les deux. */
    nom: 'Alexandre Lefebvre - Ostéopathe',
    rue: '9 Rue du Haut des Vignes',
    codePostal: '91710',
    ville: 'Vert-le-Petit',
    departement: 'Essonne',
    departementNumero: '91',
    region: 'Île-de-France',
    geo: { lat: 48.5539757, lng: 2.3632519 },
    acces: ['Cabinet au rez-de-chaussée'],
    visitesDomicile: true,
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

  telephone: { affiche: '06 46 89 10 22', international: '+33646891022' },
  /** Adresse e-mail affichée sur le site (obligatoire dans les mentions légales). */
  email: 'alexandre.lefebvre@hotmail.com',

  rendezVous: {
    service: 'Doctolib',
    url: 'https://www.doctolib.fr/osteopathe/paris/alexandre-lefebvre-paris?pid=practice-351693',
  },

  google: {
    placeId: 'ChIJd_T6ByLd5UcRhKeVh9tVQjM',
    fiche: 'https://www.google.com/maps?cid=3693609045758158724',
    laisserAvis: 'https://search.google.com/local/writereview?placeid=ChIJd_T6ByLd5UcRhKeVh9tVQjM',
  },

  tarifs: [{ prestation: 'Consultation', prix: 60 }],
  /** Durée d'une séance. */
  duree: '40 minutes',
  paiement: ['Chèque', 'Espèces'],
  carteBancaire: false,

  horaires: [
    { jours: ['Monday'], libelle: 'Lundi', ouverture: '10:00', fermeture: '20:00' },
    { jours: ['Tuesday'], libelle: 'Mardi', ouverture: '09:00', fermeture: '20:00' },
  ],
  /** Résumé des jours, utilisé dans les phrases : « je vous reçois le lundi et le mardi ». */
  joursTexte: 'le lundi et le mardi',

  /**
   * Cabinet SECONDAIRE : une seule page (/cabinet-antony/), liée depuis « Infos pratiques » et le pied de page.
   * Ne pas créer d'autres pages « Antony » : Vert-le-Petit doit rester l'adresse principale aux yeux de Google.
   */
  antony: {
    chemin: '/cabinet-antony/',
    nom: 'Lefebvre Alexandre - Ostéopathe D.O Antony',
    rue: '28 Avenue de la Providence',
    codePostal: '92160',
    ville: 'Antony',
    departement: 'Hauts-de-Seine',
    departementNumero: '92',
    region: 'Île-de-France',
    geo: { lat: 48.7566211, lng: 2.3029801 },
    acces: ['Cabinet au rez-de-chaussée', 'Parking gratuit'],
    prix: 70,
    rendezVous: 'https://www.doctolib.fr/osteopathe/paris/alexandre-lefebvre-paris',
    google: {
      placeId: 'ChIJcUPHA1G8mYYRrYsn4PatH-8',
      fiche: 'https://www.google.com/maps?cid=17230681975177055149',
      laisserAvis: 'https://search.google.com/local/writereview?placeid=ChIJcUPHA1G8mYYRrYsn4PatH-8',
    },
    horaires: [
      { jours: ['Wednesday'], libelle: 'Mercredi', ouverture: '14:00', fermeture: '17:00' },
      { jours: ['Thursday'], libelle: 'Jeudi', ouverture: '14:00', fermeture: '21:00' },
      { jours: ['Saturday'], libelle: 'Samedi', ouverture: '14:00', fermeture: '21:00' },
    ],
  },
} as const;

export const nomComplet = `${site.praticien.prenom} ${site.praticien.nom}`;
export const adresseLigne = `${site.cabinet.rue}, ${site.cabinet.codePostal} ${site.cabinet.ville}`;
/** Itinéraire Google Maps vers la fiche exacte du cabinet. */
export const itineraireVers = (c: { nom: string; rue: string; codePostal: string; ville: string }, placeId: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${c.nom}, ${c.rue}, ${c.codePostal} ${c.ville}`)}&destination_place_id=${placeId}`;
export const itineraire = itineraireVers(site.cabinet, site.google.placeId);
export const telHref = `tel:${site.telephone.international}`;
/** « 08:30 » → « 8 h 30 », « 13:00 » → « 13 h » */
export function heureFr(h: string) {
  const [hh, mm] = h.split(':');
  return `${Number(hh)} h${mm === '00' ? '' : ` ${mm}`}`;
}
/** « Paiement par chèque ou espèces. La carte bancaire n’est pas acceptée. » */
export const paiementTexte = `Paiement par ${site.paiement.join(' ou ').toLowerCase()}.${site.carteBancaire ? '' : ' La carte bancaire n’est pas acceptée.'}`;
export const prixMin = Math.min(...site.tarifs.map((t) => t.prix));
export const prixMax = Math.max(...site.tarifs.map((t) => t.prix));

/** Lien de prise de rendez-vous avec paramètres UTM pour savoir quel bouton a été cliqué. */
export function lienRdv(emplacement: string, page: string = site.rendezVous.url) {
  const u = new URL(page);
  u.searchParams.set('utm_source', 'site');
  u.searchParams.set('utm_medium', 'bouton');
  u.searchParams.set('utm_campaign', 'rendez-vous');
  u.searchParams.set('utm_content', emplacement);
  return u.href;
}

/** Sur la page d'Antony, les boutons communs (en-tête, barre mobile) ouvrent l'agenda d'Antony. */
export const agendaPour = (chemin: string) => (chemin.startsWith(site.antony.chemin) ? site.antony.rendezVous : site.rendezVous.url);
