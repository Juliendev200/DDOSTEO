// Données structurées (JSON-LD) générées à partir de src/config/site.ts
import { site, nomComplet, itineraire, itineraireVers, prixMin, prixMax } from '../config/site';

const base = site.url;
export const ids = {
  cabinet: `${base}/#cabinet`,
  praticien: `${base}/#praticien`,
  site: `${base}/#site`,
  antony: `${base}${site.antony.chemin}#cabinet`,
};

export const urlAbsolue = (chemin: string) => new URL(chemin, base + '/').href;

type Horaire = { jours: readonly string[]; ouverture: string; fermeture: string };
const horairesSchema = (horaires: readonly Horaire[]) =>
  horaires.map((h) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: h.jours.map((j) => `https://schema.org/${j}`),
    opens: h.ouverture,
    closes: h.fermeture,
  }));
const adresseSchema = (c: { rue: string; codePostal: string; ville: string; region: string }) => ({
  '@type': 'PostalAddress',
  streetAddress: c.rue,
  postalCode: c.codePostal,
  addressLocality: c.ville,
  addressRegion: c.region,
  addressCountry: 'FR',
});

/** Blocs présents sur toutes les pages : cabinet, praticien, site. */
export function grapheGlobal() {
  const c = site.cabinet;
  return [
    {
      '@type': 'MedicalBusiness',
      '@id': ids.cabinet,
      name: c.nom,
      alternateName: `${nomComplet}, ostéopathe à ${c.ville}`,
      description: `Cabinet d’ostéopathie à ${c.ville} (${c.departementNumero}) : mal de dos, cervicales, stress, sportifs, femmes enceintes, nourrissons et seniors.`,
      url: `${base}/`,
      logo: urlAbsolue('/logo.png'),
      image: urlAbsolue('/og.jpg'),
      telephone: site.telephone.international,
      ...(site.email && { email: site.email }),
      priceRange: prixMin === prixMax ? `${prixMin} €` : `${prixMin} € – ${prixMax} €`,
      currenciesAccepted: 'EUR',
      paymentAccepted: site.paiement.join(', '),
      address: adresseSchema(c),
      geo: { '@type': 'GeoCoordinates', latitude: c.geo.lat, longitude: c.geo.lng },
      hasMap: itineraire,
      areaServed: [c.ville, ...site.communes].map((name) => ({ '@type': 'City', name })),
      openingHoursSpecification: horairesSchema(site.horaires),
      sameAs: [site.rendezVous.url, site.google.fiche],
      employee: { '@id': ids.praticien },
      founder: { '@id': ids.praticien },
    },
    {
      '@type': 'Person',
      '@id': ids.praticien,
      name: nomComplet,
      givenName: site.praticien.prenom,
      familyName: site.praticien.nom,
      jobTitle: 'Ostéopathe',
      url: urlAbsolue('/le-praticien/'),
      image: urlAbsolue('/og.jpg'),
      worksFor: { '@id': ids.cabinet },
      identifier: { '@type': 'PropertyValue', propertyID: 'RPPS', value: site.praticien.numeroRpps },
      hasCredential: {
        '@type': 'EducationalOccupationalCredential',
        name: 'Diplôme d’ostéopathe (D.O.)',
        credentialCategory: 'degree',
        recognizedBy: { '@type': 'CollegeOrUniversity', name: site.praticien.ecole },
      },
      alumniOf: { '@type': 'CollegeOrUniversity', name: site.praticien.ecole },
      knowsLanguage: site.praticien.langues,
      knowsAbout: ['Ostéopathie', 'Lombalgie', 'Cervicalgie', 'Ostéopathie pédiatrique', 'Ostéopathie périnatale', 'Ostéopathie du sport'],
    },
    {
      '@type': 'WebSite',
      '@id': ids.site,
      url: `${base}/`,
      name: site.nomSite,
      alternateName: [`${nomComplet} Ostéopathe`, `Ostéopathe ${site.cabinet.ville}`],
      inLanguage: 'fr-FR',
      publisher: { '@id': ids.cabinet },
    },
  ];
}

/** Cabinet secondaire d'Antony : bloc présent uniquement sur sa page. */
export function cabinetAntony() {
  const a = site.antony;
  return {
    '@type': 'MedicalBusiness',
    '@id': ids.antony,
    name: a.nom,
    description: `Second cabinet de ${nomComplet}, ostéopathe à ${site.cabinet.ville}, situé à ${a.ville} (${a.departementNumero}).`,
    url: urlAbsolue(a.chemin),
    logo: urlAbsolue('/logo.png'),
    image: urlAbsolue('/og.jpg'),
    telephone: site.telephone.international,
    priceRange: `${a.prix} €`,
    currenciesAccepted: 'EUR',
    paymentAccepted: site.paiement.join(', '),
    address: adresseSchema(a),
    geo: { '@type': 'GeoCoordinates', latitude: a.geo.lat, longitude: a.geo.lng },
    hasMap: itineraireVers(a, a.google.placeId),
    openingHoursSpecification: horairesSchema(a.horaires),
    sameAs: [a.rendezVous, a.google.fiche],
    employee: { '@id': ids.praticien },
  };
}

export type Miette = { nom: string; chemin: string };

export function filAriane(miettes: Miette[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: miettes.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: m.nom,
      item: urlAbsolue(m.chemin),
    })),
  };
}

export function pageFaq(faq: readonly { q: string; a: string }[], chemin: string) {
  return {
    '@type': 'FAQPage',
    '@id': `${urlAbsolue(chemin)}#faq`,
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

/** Un motif de consultation, décrit comme un service du cabinet. */
export function service(opts: { nom: string; description: string; chemin: string }) {
  return {
    '@type': 'Service',
    '@id': `${urlAbsolue(opts.chemin)}#service`,
    name: `Ostéopathie : ${opts.nom.toLowerCase()}`,
    serviceType: 'Ostéopathie',
    description: opts.description,
    url: urlAbsolue(opts.chemin),
    provider: { '@id': ids.cabinet },
    areaServed: [site.cabinet.ville, ...site.communes].map((name) => ({ '@type': 'City', name })),
  };
}

export function article(opts: { titre: string; description: string; chemin: string; date: Date; maj?: Date; image: string; mots: number; sources?: readonly { titre: string; editeur: string; url: string }[] }) {
  return {
    '@type': 'Article',
    '@id': `${urlAbsolue(opts.chemin)}#article`,
    headline: opts.titre,
    description: opts.description,
    mainEntityOfPage: urlAbsolue(opts.chemin),
    datePublished: opts.date.toISOString(),
    dateModified: (opts.maj ?? opts.date).toISOString(),
    image: urlAbsolue(opts.image),
    wordCount: opts.mots,
    ...(opts.sources?.length && {
      citation: opts.sources.map((s) => ({ '@type': 'WebPage', name: s.titre, url: s.url, publisher: { '@type': 'Organization', name: s.editeur } })),
    }),
    inLanguage: 'fr-FR',
    author: { '@id': ids.praticien },
    publisher: { '@id': ids.cabinet },
  };
}
