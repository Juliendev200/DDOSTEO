/**
 * Worker « bilan » : lancé chaque matin par Cloudflare.
 * - efface les empreintes et la clé de la veille, et les totaux de plus de 25 mois ;
 * - en début de mois, envoie le bilan du mois terminé (nouvel essai le lendemain en cas d'échec, jusqu'au 7).
 */
import { nomComplet, site } from '../src/config/site.ts';
import { calculer, type Ligne } from './calcul.ts';
import { decalerMois, jourParis } from './commun.ts';
import { courbe } from './courbe.ts';
import { rendre } from './mail.ts';
import noms from './pages.json';

interface Env {
  MESURES: D1Database;
  EMAIL: SendEmail;
  /** Secrets : adresses jamais écrites dans le dépôt. Destinataires séparés par des virgules. */
  DESTINATAIRES: string;
  EXPEDITEUR: string;
}

export async function lireBilan(db: D1Database, mois: string) {
  const [totaux, details, jours] = await db.batch<Record<string, never>>([
    db.prepare("SELECT substr(jour,1,7) mois, type, '' page, '' detail, SUM(n) n FROM compteur WHERE jour >= ? AND jour < ? AND type IN ('visite','contact') GROUP BY 1, 2").bind(`${decalerMois(mois, -11)}-01`, `${mois}-01`),
    db.prepare('SELECT ? mois, type, page, detail, SUM(n) n FROM compteur WHERE jour >= ? AND jour < ? GROUP BY type, page, detail').bind(mois, `${mois}-01`, `${decalerMois(mois, 1)}-01`),
    db.prepare("SELECT CAST(strftime('%w', jour) AS INTEGER) j, SUM(n) n FROM compteur WHERE type = 'contact' AND jour >= ? AND jour < ? GROUP BY 1").bind(`${mois}-01`, `${decalerMois(mois, 1)}-01`),
  ]);
  const semaine = Array(7).fill(0);
  for (const { j, n } of jours.results as unknown as { j: number; n: number }[]) semaine[(j + 6) % 7] = n;
  return calculer(mois, [...totaux.results, ...details.results] as unknown as Ligne[], semaine, noms);
}

export default {
  async scheduled(evenement, env) {
    const db = env.MESURES;
    const jour = jourParis(new Date(evenement.scheduledTime));
    await db.batch([
      db.prepare('DELETE FROM empreinte WHERE jour < ?').bind(jour),
      db.prepare('DELETE FROM cle_du_jour WHERE jour < ?').bind(jour),
      db.prepare('DELETE FROM compteur WHERE jour < ?').bind(`${decalerMois(jour.slice(0, 7), -25)}-01`),
    ]);
    if (Number(jour.slice(8)) > 7) return;

    const mois = decalerMois(jour.slice(0, 7), -1);
    if (await db.prepare('SELECT 1 FROM envoi WHERE mois = ?').bind(mois).first()) return;
    const bilan = await lireBilan(db, mois);
    if (!bilan.visites) return;

    const image = bilan.historique.length > 1 ? await courbe(bilan.historique.map((x) => x.visites)) : null;
    const { objet, html, texte } = rendre(bilan, { nom: nomComplet, site: site.url, courbe: 'cid:courbe' });
    await env.EMAIL.send({
      from: { email: env.EXPEDITEUR, name: `Site ${nomComplet}` },
      to: env.DESTINATAIRES.split(',').map((a) => a.trim()),
      subject: objet,
      html,
      text: texte,
      attachments: image ? [{ content: image, filename: 'visites.png', type: 'image/png', disposition: 'inline', contentId: 'courbe' }] : [],
    });
    await db.prepare('INSERT INTO envoi (mois, le) VALUES (?, ?)').bind(mois, jour).run();
  },
} satisfies ExportedHandler<Env>;
