// Génère l'image de partage (avec le portrait), le logo et les favicons.
// Usage : node scripts/generer-visuels.mjs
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

async function jpg(svg, file) {
  await sharp(Buffer.from(svg)).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
}

await mkdir('public', { recursive: true });


// Image de partage (réseaux sociaux, messageries) : 1200 × 630
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${C.sable}"/>
${colonne({ cx: 752, top: 90, height: 450, amp: 30, scale: 0.95, stroke: C.mousse, width: 2.4 })}
  <text x="80" y="250" font-family="Georgia, serif" font-size="64" fill="${C.encre}">Alexandre Lefebvre</text>
  <text x="80" y="330" font-family="Georgia, serif" font-size="40" fill="${C.mousse}">Ostéopathe à Vert-le-Petit (91)</text>
  <text x="80" y="420" font-family="Arial, sans-serif" font-size="27" fill="${C.argile}">Dos, nuque, stress, sport, grossesse, bébés</text>
</svg>`;
const portrait = await sharp('src/assets/photos/portrait.jpg').resize(400, 630, { position: 'top' }).toBuffer();
await sharp(Buffer.from(og)).composite([{ input: portrait, left: 800, top: 0 }]).jpeg({ quality: 84, mozjpeg: true }).toFile('public/og.jpg');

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
