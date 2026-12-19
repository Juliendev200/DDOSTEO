// Génère les visuels provisoires du site (photos à remplacer, image de partage, logo, favicons).
// Usage : node scripts/generer-visuels.mjs
// Les vraies photos d'Alexandre remplaceront les fichiers de src/assets/photos/ (mêmes noms).
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const C = {
  papier: '#FDFBF7',
  sableClair: '#F3E9DA',
  sable: '#E4D2B7',
  gres: '#B99B72',
  mousse: '#34503A',
  encre: '#2A241F',
  argile: '#6A5D51',
};

// Colonne vertébrale stylisée : 24 vertèbres le long d'une courbe en S.
function colonne({ cx, top, height, amp, scale = 1, stroke = C.mousse, width = 2 }) {
  const n = 24;
  let out = '';
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const y = top + t * height;
    const x = cx + amp * Math.sin(Math.PI * (2 * t - 0.2));
    const dx = amp * Math.PI * 2 * Math.cos(Math.PI * (2 * t - 0.2)) / height;
    const angle = (Math.atan(dx) * 180) / Math.PI;
    const w = (12 + 20 * Math.pow(t, 0.9)) * scale;
    const h = (6 + 7 * t) * scale;
    out += `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(h / 2.2).toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${width}" transform="rotate(${(-angle).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return out;
}

function photo({ w, h, titre, detail }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.sableClair}"/><stop offset="1" stop-color="${C.sable}"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <g opacity="0.55">${colonne({ cx: w * 0.72, top: h * 0.1, height: h * 0.8, amp: w * 0.035, scale: h / 520, stroke: C.gres, width: 2.2 })}</g>
  <text x="${w * 0.08}" y="${h * 0.78}" font-family="Georgia, serif" font-size="${Math.round(h * 0.06)}" fill="${C.encre}">${titre}</text>
  <text x="${w * 0.08}" y="${h * 0.78 + h * 0.07}" font-family="Arial, sans-serif" font-size="${Math.round(h * 0.035)}" fill="${C.argile}">${detail}</text>
</svg>`;
}

async function jpg(svg, file) {
  await sharp(Buffer.from(svg)).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
}

await mkdir('src/assets/photos', { recursive: true });
await mkdir('public', { recursive: true });

await jpg(photo({ w: 1200, h: 1500, titre: 'Photo à remplacer', detail: 'Portrait d’Alexandre au cabinet' }), 'src/assets/photos/portrait.jpg');
await jpg(photo({ w: 1800, h: 1200, titre: 'Photo à remplacer', detail: 'La salle de consultation' }), 'src/assets/photos/cabinet.jpg');
await jpg(photo({ w: 1800, h: 1200, titre: 'Photo à remplacer', detail: 'Une séance en cours (mains, table de soin)' }), 'src/assets/photos/seance.jpg');
await jpg(photo({ w: 1800, h: 1200, titre: 'Photo à remplacer', detail: 'La façade et l’entrée du cabinet' }), 'src/assets/photos/facade.jpg');

// Image de partage (réseaux sociaux, messageries) : 1200 × 630
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${C.sable}"/>
  ${colonne({ cx: 1010, top: 70, height: 490, amp: 42, scale: 1.25, stroke: C.mousse, width: 3 })}
  <text x="80" y="250" font-family="Georgia, serif" font-size="64" fill="${C.encre}">Alexandre Lefebvre</text>
  <text x="80" y="330" font-family="Georgia, serif" font-size="44" fill="${C.mousse}">Ostéopathe à Vert-le-Petit (91)</text>
  <text x="80" y="420" font-family="Arial, sans-serif" font-size="30" fill="${C.argile}">Dos, nuque, stress, sport, grossesse, bébés, seniors</text>
</svg>`;
await jpg(og, 'public/og.jpg');

// Logo carré (utilisé par les données structurées) et icônes
const marque = (size, bg) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  ${bg ? `<rect width="64" height="64" rx="14" fill="${C.sable}"/>` : ''}
  <rect x="22" y="10" width="20" height="9" rx="4.5" fill="${C.mousse}"/>
  <rect x="19" y="23" width="26" height="11" rx="5.5" fill="${C.mousse}"/>
  <rect x="16" y="38" width="32" height="14" rx="7" fill="${C.mousse}"/>
</svg>`;
await writeFile('public/favicon.svg', marque(64, true));
await sharp(Buffer.from(marque(512, true))).png().toFile('public/logo.png');
await sharp(Buffer.from(marque(180, true))).png().toFile('public/apple-touch-icon.png');
await sharp(Buffer.from(marque(48, true))).png().toFile('public/favicon-48.png');

console.log('Visuels générés.');
