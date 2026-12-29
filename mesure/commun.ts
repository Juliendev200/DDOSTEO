/** Règles partagées entre la collecte (functions/api/mesure.ts) et le bilan mensuel (mesure/worker.ts). */

/** Date du jour à Paris, au format AAAA-MM-JJ. */
export const jourParis = (d = new Date()) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(d);

/** « 2027-12 » décalé de n mois. */
export function decalerMois(mois: string, n: number) {
  const [a, m] = mois.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 7);
}

export const PROVENANCES = {
  google: 'Recherche Google',
  fiche: 'Fiche Google (Maps)',
  direct: 'Accès direct',
  doctolib: 'Doctolib',
  ia: 'Assistants IA',
  moteurs: 'Autres moteurs',
  reseaux: 'Réseaux sociaux',
  sites: 'Autres sites',
} as const;
export type Provenance = keyof typeof PROVENANCES;

export const ZONES = {
  entete: 'Menu du haut',
  haut: 'Haut de la page',
  milieu: 'Milieu de la page',
  bas: 'Bandeau du bas',
  'barre-mobile': 'Barre fixe sur mobile',
  pied: 'Pied de page',
} as const;
export type Zone = keyof typeof ZONES;

/** D'où vient la visite : lien marqué (utm_source) d'abord, sinon site précédent. */
export function provenance(referent: string, utm: string, hoteSite: string): Provenance {
  const u = utm.toLowerCase();
  if (/^(fiche-google|gbp|gmb)$/.test(u)) return 'fiche';
  const h = (u || referent).toLowerCase().replace(/^www\./, '');
  if (!h || h === hoteSite.replace(/^www\./, '')) return 'direct';
  if (/chatgpt|openai|perplexity|claude|gemini|copilot|mistral/.test(h)) return 'ia';
  if (/^(maps|business)\.google\./.test(h)) return 'fiche';
  if (/(^|\.)google(\.|$)/.test(h)) return 'google';
  if (/doctolib/.test(h)) return 'doctolib';
  if (/bing|qwant|ecosia|duckduckgo|yahoo|lilo|startpage/.test(h)) return 'moteurs';
  if (/facebook|instagram|linkedin|tiktok|youtube|pinterest|threads|^t\.co$|^x\.com$|whatsapp/.test(h)) return 'reseaux';
  return 'sites';
}

export const estRobot = (ua: string) =>
  !ua || /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|curl|wget|python|axios|node|java\/|phantom|puppeteer|playwright/i.test(ua);
