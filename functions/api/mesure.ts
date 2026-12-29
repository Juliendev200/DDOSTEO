/**
 * Collecte de la mesure d'audience (Cloudflare Pages Function, adresse /api/mesure).
 * Aucun cookie, aucune adresse IP enregistrée : l'IP ne sert qu'à calculer, en mémoire, une empreinte valable un jour.
 */
import { ZONES, estRobot, jourParis, provenance } from '../../mesure/commun.ts';

interface Env {
  MESURES?: D1Database;
  ASSETS: { fetch(r: Request | string): Promise<Response> };
}

const rien = () => new Response(null, { status: 204 });
const texte = (v: unknown, max = 100) => (typeof v === 'string' ? v.slice(0, max) : '');

async function empreinte(cle: string, ...elements: string[]) {
  const octets = new TextEncoder().encode([cle, ...elements].join('\n'));
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', octets));
  return [...h.slice(0, 16)].map((o) => o.toString(16).padStart(2, '0')).join('');
}

async function cleDuJour(db: D1Database, jour: string) {
  const lire = () => db.prepare('SELECT valeur FROM cle_du_jour WHERE jour = ?').bind(jour).first<string>('valeur');
  const connue = await lire();
  if (connue) return connue;
  await db.prepare('INSERT OR IGNORE INTO cle_du_jour (jour, valeur) VALUES (?, ?)').bind(jour, crypto.randomUUID() + crypto.randomUUID()).run();
  return (await lire())!;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const db = env.MESURES;
  const url = new URL(request.url);
  const ua = request.headers.get('User-Agent') ?? '';
  // Base absente, version de test, autre site, robot ou visiteur qui refuse le suivi : on ne compte rien.
  if (!db || url.hostname.endsWith('.pages.dev')) return rien();
  if (request.headers.get('Origin') !== url.origin) return rien();
  if (estRobot(ua) || request.headers.get('Sec-GPC') === '1' || request.headers.get('DNT') === '1') return rien();

  let m: Record<string, unknown>;
  try {
    const corps = await request.text();
    if (corps.length > 1000) return rien();
    m = JSON.parse(corps);
  } catch {
    return rien();
  }
  const page = texte(m?.p, 150);
  if (!/^\/([a-z0-9-]+\/)*$/.test(page)) return rien();
  if ((await env.ASSETS.fetch(url.origin + page)).status !== 200) return rien();

  const jour = jourParis();
  const cle = await cleDuJour(db, jour);
  const ip = request.headers.get('CF-Connecting-IP') ?? '';
  /** Vrai la première fois de la journée seulement. */
  const nouveau = async (quoi: string) => {
    const r = await db.prepare('INSERT OR IGNORE INTO empreinte (jour, cle) VALUES (?, ?)').bind(jour, await empreinte(cle, quoi, ip, ua)).run();
    return r.meta.changes > 0;
  };
  const ajouter = (type: string, p = '', detail = '') =>
    db.prepare('INSERT INTO compteur (jour, type, page, detail, n) VALUES (?, ?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1').bind(jour, type, p, detail);

  const lot: D1PreparedStatement[] = [];
  if (m.t === 'vue') {
    if (await nouveau('visite')) {
      lot.push(ajouter('visite', page, provenance(texte(m.r), texte(m.s), url.hostname)));
      lot.push(ajouter('appareil', '', /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'ordinateur'));
    }
    if (await nouveau(`vue ${page}`)) lot.push(ajouter('vue', page));
  } else if (m.t === 'contact') {
    const canal = m.c === 'telephone' ? 'telephone' : 'doctolib';
    const zone = texte(m.z);
    if (Object.hasOwn(ZONES, zone) && (await nouveau(`contact ${canal}`))) lot.push(ajouter('contact', page, `${canal}:${zone}`));
  }
  if (lot.length) await db.batch(lot);
  return rien();
};
