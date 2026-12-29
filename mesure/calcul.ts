/** Transforme les totaux de la base en chiffres prêts à afficher, avec quelques constats automatiques. */
import { PROVENANCES, ZONES, decalerMois } from './commun.ts';

export type Ligne = { mois: string; type: string; page: string; detail: string; n: number };
export type Part = { nom: string; n: number };
export type Page = { page: string; nom: string; lectures: number; contacts: number };
export type Bilan = {
  mois: string;
  historique: { mois: string; visites: number; contacts: number }[];
  visites: number;
  contacts: number;
  taux: number | null;
  avant: { visites: number; contacts: number; taux: number | null } | null;
  doctolib: number;
  telephone: number;
  mobile: number | null;
  provenances: Part[];
  pages: Page[];
  zones: Part[];
  /** Contacts par jour de la semaine, du lundi au dimanche. */
  semaine: number[];
  constats: { titre: string; texte: string }[];
};

const nomJours = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const somme = (l: Ligne[]) => l.reduce((t, x) => t + x.n, 0);
const trier = (l: Part[]) => l.filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
export const pluriel = (n: number, mot: string, mots = `${mot}s`) => `${n.toLocaleString('fr-FR')} ${n > 1 ? mots : mot}`;

/**
 * @param lignes totaux des 12 derniers mois (détails utiles pour le dernier seulement)
 * @param semaine contacts du mois par jour de semaine, lundi en premier
 */
export function calculer(mois: string, lignes: Ligne[], semaine: number[], noms: Record<string, string>): Bilan {
  const total = (m: string, type: string) => somme(lignes.filter((l) => l.mois === m && l.type === type));
  const taux = (m: string) => (total(m, 'visite') ? (100 * total(m, 'contact')) / total(m, 'visite') : null);
  const du = (type: string) => lignes.filter((l) => l.mois === mois && l.type === type);
  const regrouper = (l: Ligne[], cle: (x: Ligne) => string) => {
    const g = new Map<string, number>();
    for (const x of l) g.set(cle(x), (g.get(cle(x)) ?? 0) + x.n);
    return g;
  };

  const historique = Array.from({ length: 12 }, (_, i) => decalerMois(mois, i - 11))
    .map((m) => ({ mois: m, visites: total(m, 'visite'), contacts: total(m, 'contact') }));
  const debut = historique.findIndex((h) => h.visites > 0);
  const precedent = decalerMois(mois, -1);
  const contacts = du('contact');
  const lectures = regrouper(du('vue'), (x) => x.page);
  const parPage = regrouper(contacts, (x) => x.page);
  const pages = [...new Set([...lectures.keys(), ...parPage.keys()])]
    .map((page) => ({ page, nom: noms[page] ?? page, lectures: lectures.get(page) ?? 0, contacts: parPage.get(page) ?? 0 }))
    .sort((a, b) => b.contacts - a.contacts || b.lectures - a.lectures);
  const canal = regrouper(contacts, (x) => x.detail.split(':')[0]);
  const appareils = regrouper(du('appareil'), (x) => x.detail);
  const nbAppareils = [...appareils.values()].reduce((a, b) => a + b, 0);

  const b: Bilan = {
    mois,
    historique: debut < 0 ? [] : historique.slice(debut),
    visites: total(mois, 'visite'),
    contacts: total(mois, 'contact'),
    taux: taux(mois),
    avant: total(precedent, 'visite') ? { visites: total(precedent, 'visite'), contacts: total(precedent, 'contact'), taux: taux(precedent) } : null,
    doctolib: canal.get('doctolib') ?? 0,
    telephone: canal.get('telephone') ?? 0,
    mobile: nbAppareils ? (100 * (appareils.get('mobile') ?? 0)) / nbAppareils : null,
    provenances: trier([...regrouper(du('visite'), (x) => x.detail)].map(([k, n]) => ({ nom: PROVENANCES[k as keyof typeof PROVENANCES] ?? k, n }))),
    pages,
    zones: trier([...regrouper(contacts, (x) => x.detail.split(':')[1])].map(([k, n]) => ({ nom: ZONES[k as keyof typeof ZONES] ?? k, n }))),
    semaine,
    constats: [],
  };
  b.constats = constats(b);
  return b;
}

/** Au plus trois constats. Rien n'est affirmé sur de trop petits nombres. */
function constats(b: Bilan) {
  const c: Bilan['constats'] = [];
  const motifs = b.pages.filter((p) => /^\/motifs\/.+/.test(p.page) && p.lectures >= 30);
  const lues = motifs.reduce((t, p) => t + p.lectures, 0);
  const moyenne = lues ? motifs.reduce((t, p) => t + p.contacts, 0) / lues : 0;
  const faible = motifs.filter((p) => p.contacts / p.lectures < moyenne / 2).sort((x, y) => y.lectures - x.lectures)[0];
  if (faible)
    c.push({
      titre: `Une page à retravailler : ${faible.nom}`,
      texte: `Elle a été lue ${faible.lectures} fois, pour ${faible.contacts ? pluriel(faible.contacts, 'prise de contact', 'prises de contact') : 'aucune prise de contact'}. Son texte ou son bouton peut sans doute être plus clair.`,
    });
  const article = b.pages.filter((p) => /^\/blog\/.+/.test(p.page)).sort((x, y) => y.lectures - x.lectures)[0];
  if (article && article.lectures >= 20)
    c.push({ titre: 'L’article qui attire le plus', texte: `« ${article.nom} » a été lu ${article.lectures} fois. Un article sur un sujet voisin aurait de bonnes chances d’intéresser aussi.` });
  const max = Math.max(...b.semaine);
  if (b.contacts >= 15 && b.semaine.filter((n) => n === max).length === 1 && max / b.contacts >= 0.22)
    c.push({ titre: `Le ${nomJours[b.semaine.indexOf(max)]}, jour le plus actif`, texte: `${max} prises de contact sur ${b.contacts} ont eu lieu ce jour-là. C’est le bon moment pour avoir des créneaux ouverts et le téléphone à portée de main.` });
  if (b.mobile !== null && b.mobile >= 60 && b.visites >= 30 && c.length < 3)
    c.push({ titre: 'Un site surtout consulté au téléphone', texte: `${Math.round(b.mobile / 10)} visiteurs sur 10 viennent d’un mobile.` });
  return c.slice(0, 3);
}
