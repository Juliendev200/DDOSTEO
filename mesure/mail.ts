/**
 * Le bilan mensuel en HTML pour messagerie : tableaux et styles en ligne (Gmail, Outlook, Apple Mail).
 * Toutes les barres sont des cellules colorées ; seule la courbe est une image jointe (voir courbe.ts).
 */
import { decalerMois } from './commun.ts';
import { pluriel, type Bilan, type Part } from './calcul.ts';

const C = {
  mousse: '#34503a', mousseClair: '#4a6750', papier: '#fdfbf7', sableClair: '#f3e9da', sable: '#e4d2b7',
  encre: '#2a241f', argile: '#6a5d51', visites: '#2a6e3f', contacts: '#d9834f', contactsPale: '#eecbb2',
};
const SANS = "'Alegreya Sans','Segoe UI',Helvetica,Arial,sans-serif";
const SERIF = "Alegreya,Georgia,'Times New Roman',serif";

const h = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const nb = (n: number, d = 0) => n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const dateMois = (m: string) => new Date(`${m}-15T12:00:00Z`);
const nomMois = (m: string) => dateMois(m).toLocaleDateString('fr-FR', { month: 'long', timeZone: 'UTC' });
const moisCourt = (m: string) => ({ '01': 'janv.', '02': 'févr.', '03': 'mars', '04': 'avr.', '05': 'mai', '06': 'juin', '07': 'juil.', '08': 'août', '09': 'sept.', '10': 'oct.', '11': 'nov.', '12': 'déc.' })[m.slice(5)]!;
const deMois = (m: string) => (/^[ao]/.test(nomMois(m)) ? `d’${nomMois(m)}` : `de ${nomMois(m)}`);
const majuscule = (s: string) => s[0].toUpperCase() + s.slice(1);

const table = (contenu: string, plus = '') => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" ${plus}>${contenu}</table>`;
const barreH = (part: number, couleur: string) =>
  `<table role="presentation" width="${Math.max(2, Math.round(part * 100))}%" cellpadding="0" cellspacing="0" border="0"><tr><td height="14" bgcolor="${couleur}" style="height:14px;line-height:14px;font-size:0;border-radius:0 4px 4px 0">&nbsp;</td></tr></table>`;

/** Écart avec le mois précédent, en mots : jamais la couleur seule. */
function ecart(b: Bilan, a: number, avant: number | undefined, d = 0) {
  if (avant === undefined || !b.avant) return 'premier mois mesuré';
  const e = Number((a - avant).toFixed(d));
  return e === 0 ? `comme en ${nomMois(decalerMois(b.mois, -1))}` : `${e > 0 ? '▲ +' : '▼ −'}${nb(Math.abs(e), d)} par rapport à ${nomMois(decalerMois(b.mois, -1))}`;
}

const section = (titre: string, sousTitre: string, contenu: string, fond = C.papier) => `
<tr><td class="bloc" bgcolor="${fond}" style="padding:34px 40px 6px;background:${fond}">
<h2 style="margin:0 0 4px;font:700 23px/1.25 ${SERIF};color:${C.encre}">${titre}</h2>
<p style="margin:0 0 20px;font:400 16px/1.45 ${SANS};color:${C.argile}">${sousTitre}</p>
${contenu}
</td></tr><tr><td height="26" bgcolor="${fond}" style="height:26px;font-size:0;line-height:0;background:${fond}">&nbsp;</td></tr>`;

function barres(lignes: { nom: string; n: number; note?: string }[], couleur: string) {
  const max = Math.max(...lignes.map((l) => l.n), 1);
  return table(lignes.map((l) => `<tr>
<td class="nom" width="38%" valign="middle" style="padding:7px 12px 7px 0;font:400 16px/1.25 ${SANS};color:${C.encre}">${h(l.nom)}${l.note ? `<br><span style="font-size:14px;color:${C.argile}">${h(l.note)}</span>` : ''}</td>
<td valign="middle" style="padding:7px 0">${barreH(l.n / max, couleur)}</td>
<td width="44" align="right" valign="middle" style="padding:7px 0 7px 8px;font:700 17px/1 ${SANS};color:${C.encre}">${nb(l.n)}</td></tr>`).join(''));
}

function colonnes(valeurs: { nom: string; n: number }[], hauteur = 120) {
  const max = Math.max(...valeurs.map((v) => v.n), 1);
  const l = `${(100 / valeurs.length).toFixed(3)}%`;
  return table(`<tr>${valeurs.map((v, i) => `
<td width="${l}" valign="bottom" align="center" style="padding:0 3px;font:700 15px/1 ${SANS};color:${C.encre}"><div style="padding-bottom:6px">${nb(v.n)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:30px;margin:0 auto"><tr><td height="${Math.max(2, Math.round((v.n / max) * hauteur))}" bgcolor="${i === valeurs.length - 1 ? C.contacts : C.contactsPale}" style="height:${Math.max(2, Math.round((v.n / max) * hauteur))}px;font-size:0;line-height:0;border-radius:4px 4px 0 0">&nbsp;</td></tr></table></td>`).join('')}</tr>
<tr>${valeurs.map((v) => `<td align="center" class="mois" style="border-top:2px solid ${C.sable};padding-top:7px;font:400 14px/1 ${SANS};color:${C.argile}">${v.nom}</td>`).join('')}</tr>`, 'style="table-layout:fixed"');
}

function semaine(jours: number[]) {
  const max = Math.max(...jours, 1);
  const teintes = ['#f3e9da', '#f4dccb', '#eecbb2', '#e5a982', '#d9834f'];
  return table(`<tr>${jours.map((n, i) => `<td width="14.28%" align="center" style="padding:0 2px"><div style="padding-bottom:6px;font:400 14px/1 ${SANS};color:${C.argile}">${['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'][i]}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="54" align="center" bgcolor="${teintes[Math.ceil((n / max) * 4)]}" style="height:54px;border-radius:4px;font:700 18px/1 ${SANS};color:${C.encre}">${n}</td></tr></table></td>`).join('')}</tr>`, 'style="table-layout:fixed"');
}

/** Une barre partagée en deux, avec les noms et les chiffres écrits au-dessus. */
function partage(a: Part, b: Part) {
  const total = a.n + b.n || 1;
  const pa = Math.round((100 * a.n) / total);
  const cote = (p: Part, couleur: string, align: string) => `<td align="${align}" style="padding-bottom:9px;font:400 16px/1.2 ${SANS};color:${C.encre}"><span style="color:${couleur}">●</span> ${p.nom} <strong>${nb(p.n)}</strong></td>`;
  return table(`<tr>${cote(a, C.contacts, 'left')}${cote(b, C.mousse, 'right')}</tr>`) +
    table(`<tr>${a.n ? `<td width="${pa}%" height="20" bgcolor="${C.contacts}" style="height:20px;font-size:0;line-height:0;border-radius:4px ${b.n ? '0 0' : '4px 4px'} 4px">&nbsp;</td>` : ''}${a.n && b.n ? `<td width="2" style="width:2px;font-size:0">&nbsp;</td>` : ''}${b.n ? `<td height="20" bgcolor="${C.mousse}" style="height:20px;font-size:0;line-height:0;border-radius:${a.n ? '0 4px 4px 0' : '4px'}">&nbsp;</td>` : ''}</tr>`);
}

export type Options = { nom: string; site: string; /** Adresse de l'image de la courbe : cid:… dans un mail, data:… dans l'aperçu. */ courbe: string; exemple?: boolean };

export function rendre(b: Bilan, o: Options) {
  const mois = nomMois(b.mois);
  const annee = b.mois.slice(0, 4);
  const plusDe2 = b.historique.length > 1;
  const titreVisites = !b.avant
    ? `${pluriel(b.visites, 'visite')} ce mois-ci`
    : b.visites > b.avant.visites ? 'Les visites progressent' : b.visites < b.avant.visites ? 'Les visites reculent' : 'Les visites sont stables';
  const maxHisto = Math.max(...b.historique.map((x) => x.contacts));
  const pagesContact = b.pages.filter((p) => p.contacts > 0).slice(0, 6);
  const objet = `${majuscule(mois)} : ${b.contacts ? pluriel(b.contacts, 'prise de contact', 'prises de contact') : pluriel(b.visites, 'visite')} depuis votre site`;

  const tuile = (valeur: string, nom: string, note: string) => `<td class="tuile" width="33.33%" valign="top" style="padding:18px 16px 20px 0;border-top:2px solid #6f8a6b">
<div style="font:700 34px/1 ${SERIF};color:#ffffff">${valeur}</div>
<div style="padding-top:7px;font:700 16px/1.25 ${SANS};color:#ffffff">${nom}</div>
<div style="padding-top:3px;font:400 14px/1.35 ${SANS};color:#dbe4d6">${note}</div></td>`;
  const vertebre = (l: number, e: number) => `<table role="presentation" align="center" width="${l}" cellpadding="0" cellspacing="0" border="0"><tr><td height="${e}" bgcolor="${C.sable}" style="height:${e}px;font-size:0;line-height:0;border-radius:${e / 2}px">&nbsp;</td></tr><tr><td height="3" style="height:3px;font-size:0;line-height:0">&nbsp;</td></tr></table>`;

  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>${h(objet)}</title>
<style>
body{margin:0;padding:0;background:${C.sable}}
img{border:0;display:block}
@media (max-width:600px){
.bloc{padding-left:20px!important;padding-right:20px!important}
.cadre{padding:0!important}
.grand{font-size:84px!important}
.accroche{padding-left:16px!important}
.accroche h1{font-size:21px!important}
.tuile{display:block!important;width:auto!important;padding:14px 0!important}
.mois{font-size:12px!important}
.un-sur-deux,.un-sur-deux strong{color:transparent!important}
.nom{width:44%!important}
}
</style></head>
<body style="margin:0;background:${C.sable}">
<div style="display:none;max-height:0;overflow:hidden">${h(`${pluriel(b.visites, 'visite')}, ${pluriel(b.contacts, 'prise de contact', 'prises de contact')} : le détail du mois en images.`)}</div>
${table(`<tr><td class="cadre" align="center" style="padding:28px 12px">
<!--[if mso]><table role="presentation" width="640" align="center"><tr><td><![endif]-->
${table(`
${o.exemple ? `<tr><td align="center" bgcolor="${C.encre}" style="padding:9px 20px;font:400 14px/1.4 ${SANS};color:${C.sableClair}">Exemple de bilan : tous les chiffres sont fictifs.</td></tr>` : ''}
<tr><td class="bloc" bgcolor="${C.mousse}" style="padding:28px 40px 14px;background:${C.mousse}">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="32" valign="middle">${vertebre(18, 7)}${vertebre(24, 8)}${vertebre(30, 10)}</td>
<td style="padding-left:14px;font:400 16px/1.3 ${SANS};color:#dbe4d6"><strong style="font:700 19px/1.2 ${SERIF};color:#ffffff">${h(o.nom)}</strong><br>Bilan du site, ${mois} ${annee}</td></tr></table>
${table(`<tr><td class="grand" width="1" valign="middle" style="padding:18px 0 14px;font:700 128px/0.95 ${SERIF};color:#ffffff;white-space:nowrap">${nb(b.contacts)}</td>
<td class="accroche" valign="middle" style="padding:18px 0 14px 22px"><h1 style="margin:0;font:700 25px/1.2 ${SERIF};color:#ffffff">${b.contacts > 1 ? 'prises de contact' : 'prise de contact'} depuis votre site</h1>
<p style="margin:8px 0 0;font:400 17px/1.4 ${SANS};color:#f1c9ad">${ecart(b, b.contacts, b.avant?.contacts)}</p></td></tr>`)}
${table(`<tr>
${tuile(nb(b.visites), b.visites > 1 ? 'visites' : 'visite', ecart(b, b.visites, b.avant?.visites))}
${tuile(b.taux === null ? '–' : nb(b.taux, 1), 'contacts pour 100 visites', b.taux === null ? '' : ecart(b, b.taux, b.avant?.taux ?? undefined, 1))}
${tuile(b.mobile === null ? '–' : `${nb(b.mobile)} %`, 'sur téléphone', 'le reste sur ordinateur ou tablette')}
</tr>`)}
</td></tr>

${plusDe2 ? section(titreVisites, `${pluriel(b.visites, 'visite')} en ${mois}. Une personne compte une fois par jour.`, `
<img src="${o.courbe}" width="560" alt="Visites par mois : ${b.historique.map((x) => `${moisCourt(x.mois)} ${x.visites}`).join(', ')}" style="width:100%;height:auto">
${table(`<tr>${b.historique.map((x, i) => `<td align="center" class="mois${(b.historique.length - 1 - i) % 2 ? ' un-sur-deux' : ''}" style="border-top:2px solid ${C.sable};padding-top:7px;font:400 14px/1.35 ${SANS};color:${C.argile}">${moisCourt(x.mois)}<br><strong style="color:${C.encre}">${nb(x.visites)}</strong></td>`).join('')}</tr>`, 'style="table-layout:fixed"')}`) : ''}

${plusDe2 && maxHisto > 0 ? section(b.contacts === maxHisto && b.historique.filter((x) => x.contacts === maxHisto).length === 1 ? 'Votre meilleur mois pour les prises de contact' : 'Les prises de contact, mois par mois', 'Clics sur Doctolib et sur votre numéro de téléphone.', colonnes(b.historique.map((x) => ({ nom: moisCourt(x.mois).replace('.', ''), n: x.contacts }))) + (b.contacts ? `<div style="height:26px;line-height:26px;font-size:0">&nbsp;</div>${partage({ nom: 'Doctolib', n: b.doctolib }, { nom: 'Téléphone', n: b.telephone })}` : ''), C.sableClair) : ''}

${b.provenances.length ? section('D’où viennent vos visiteurs', `Visites ${deMois(b.mois)}, selon le site ou l’appli d’origine.`, barres(b.provenances.slice(0, 7), C.visites)) : ''}

${pagesContact.length ? section('Les pages d’où l’on vous contacte', `Nombre de prises de contact faites depuis chaque page${b.pages.filter((p) => p.contacts > 0).length > pagesContact.length ? `, pour les ${pagesContact.length} premières` : ''}.`, barres(pagesContact.map((p) => ({ nom: p.nom, n: p.contacts, note: pluriel(p.lectures, 'lecture') })), C.contacts), C.sableClair) : ''}

${b.contacts ? section('Quand et où l’on vous contacte', 'Prises de contact par jour de la semaine, puis par bouton utilisé.', `${semaine(b.semaine)}<div style="height:22px;line-height:22px;font-size:0">&nbsp;</div>${barres(b.zones, C.contacts)}`) : ''}

${b.constats.length ? `<tr><td class="bloc" bgcolor="${C.sable}" style="padding:34px 40px 30px;background:${C.sable}">
<h2 style="margin:0 0 14px;font:700 23px/1.25 ${SERIF};color:${C.encre}">À retenir ce mois-ci</h2>
${b.constats.map((c) => `<p style="margin:0 0 16px;font:400 17px/1.5 ${SANS};color:${C.encre}"><strong>${h(c.titre)}</strong><br>${h(c.texte)}</p>`).join('')}
</td></tr>` : ''}

<tr><td class="bloc" bgcolor="${C.mousse}" style="padding:24px 40px 28px;background:${C.mousse};font:400 15px/1.5 ${SANS};color:#dbe4d6">
Un clic n’est pas toujours un rendez-vous pris : comparez avec votre agenda. ${b.visites < 100 ? 'Avec peu de visites, les écarts d’un mois à l’autre sont souvent dus au hasard. ' : ''}<br><br>
Chiffres anonymes, sans cookie, mesurés sur <a href="${h(o.site)}" style="color:#ffffff">${h(new URL(o.site).hostname)}</a>.
</td></tr>`, `style="max-width:640px;margin:0 auto;background:${C.papier}"`)}
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>`, `bgcolor="${C.sable}"`)}
</body></html>`;

  const texte = [
    `Bilan du site, ${mois} ${annee}${o.exemple ? ' (chiffres fictifs)' : ''}`, '',
    `Prises de contact : ${b.contacts} (${ecart(b, b.contacts, b.avant?.contacts)}), dont Doctolib ${b.doctolib} et téléphone ${b.telephone}`,
    `Visites : ${b.visites} (${ecart(b, b.visites, b.avant?.visites)})`,
    ...(b.taux === null ? [] : [`Contacts pour 100 visites : ${nb(b.taux, 1)}`]), '',
    'Provenance :', ...b.provenances.map((p) => `- ${p.nom} : ${p.n}`), '',
    'Pages qui amènent des contacts :', ...pagesContact.map((p) => `- ${p.nom} : ${p.contacts} (${pluriel(p.lectures, 'lecture')})`), '',
    ...b.constats.map((c) => `${c.titre}. ${c.texte}`),
  ].join('\n');
  return { objet, html, texte };
}
