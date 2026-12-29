/**
 * Dessine la courbe des visites en PNG, sans bibliothèque : les messageries n'affichent ni SVG ni JavaScript.
 * Image à palette (1 octet par pixel), assez légère pour l'offre gratuite de Cloudflare Workers.
 */
type RVB = [number, number, number];
const FOND: RVB = [253, 251, 247];
const TRAIT: RVB = [42, 110, 63];
const AIRE: RVB = [197, 217, 196];
const melange = (a: RVB, b: RVB, t: number): RVB => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RVB;

const NIV = 24; // dégradé de l'aire
const LISSE = 12; // bords adoucis du trait
const palette: RVB[] = [
  ...Array.from({ length: NIV }, (_, i) => melange(FOND, AIRE, i / (NIV - 1))),
  ...Array.from({ length: LISSE }, (_, i) => melange(FOND, TRAIT, i / (LISSE - 1))),
  ...Array.from({ length: LISSE }, (_, i) => melange(AIRE, TRAIT, i / (LISSE - 1))),
];

/** Courbe lisse qui ne dépasse jamais les valeurs réelles (interpolation cubique monotone). */
function interpoler(xs: number[], ys: number[]) {
  const n = xs.length;
  const p = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = ys.map((_, i) => (i === 0 ? p[0] : i === n - 1 ? p[n - 2] : p[i - 1] * p[i] <= 0 ? 0 : (2 * p[i - 1] * p[i]) / (p[i - 1] + p[i])));
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = Math.min(1, Math.max(0, (x - xs[i]) / h));
    return ys[i] * (1 + 2 * t) * (1 - t) ** 2 + h * m[i] * t * (1 - t) ** 2 + ys[i + 1] * t * t * (3 - 2 * t) + h * m[i + 1] * t * t * (t - 1);
  };
}

const TABLE_CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function morceau(type: string, donnees: Uint8Array) {
  const o = new Uint8Array(12 + donnees.length);
  const v = new DataView(o.buffer);
  v.setUint32(0, donnees.length);
  o.set(new TextEncoder().encode(type), 4);
  o.set(donnees, 8);
  let c = 0xffffffff;
  for (let i = 4; i < 8 + donnees.length; i++) c = TABLE_CRC[(c ^ o[i]) & 255] ^ (c >>> 8);
  v.setUint32(8 + donnees.length, (c ^ 0xffffffff) >>> 0);
  return o;
}

/** Les points sont centrés dans des colonnes égales, pour s'aligner avec les mois écrits sous l'image. */
export async function courbe(valeurs: number[], L = 1120, H = 260): Promise<Uint8Array> {
  const pas = L / valeurs.length;
  const xs = valeurs.map((_, i) => pas * (i + 0.5));
  const max = Math.max(...valeurs, 1);
  const y = (v: number) => H - 6 - (v / max) * (H - 36);
  const ys = valeurs.map(y);
  const f = interpoler(xs, ys);
  const img = new Uint8Array((L + 1) * H); // premier octet de chaque ligne : filtre PNG « aucun »
  const x0 = Math.ceil(xs[0]);
  const x1 = Math.floor(xs[xs.length - 1]);
  for (let x = x0; x <= x1; x++) {
    const c = f(x);
    const demi = 3 * Math.hypot(1, f(x + 0.5) - f(x - 0.5)); // trait de 6 px, corrigé de la pente
    for (let l = Math.max(0, Math.floor(c - demi - 1)); l < H; l++) {
      const d = Math.abs(l + 0.5 - c);
      const a = Math.min(1, Math.max(0, demi + 0.5 - d));
      const fondu = Math.round((NIV - 1) * (1 - (l - c) / (H - c)));
      img[l * (L + 1) + 1 + x] = a > 0 ? NIV + (l + 0.5 > c ? LISSE : 0) + Math.round(a * (LISSE - 1)) : Math.max(0, Math.min(NIV - 1, fondu));
    }
  }
  xs.forEach((cx, i) => {
    const dernier = i === xs.length - 1;
    const r = dernier ? 13 : 7;
    const bord = r + 5;
    for (let l = Math.max(0, Math.floor(ys[i] - bord)); l <= Math.min(H - 1, ys[i] + bord); l++)
      for (let x = Math.max(0, Math.floor(cx - bord)); x <= Math.min(L - 1, cx + bord); x++) {
        const d = Math.hypot(x + 0.5 - cx, l + 0.5 - ys[i]);
        if (d <= bord) img[l * (L + 1) + 1 + x] = NIV + Math.round(Math.min(1, Math.max(0, r + 0.5 - d)) * (LISSE - 1));
      }
  });

  const compresse = new Uint8Array(await new Response(new Blob([img]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  const entete = new Uint8Array(13);
  const v = new DataView(entete.buffer);
  v.setUint32(0, L);
  v.setUint32(4, H);
  entete.set([8, 3, 0, 0, 0], 8);
  const parties = [
    Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10),
    morceau('IHDR', entete),
    morceau('PLTE', Uint8Array.from(palette.flat())),
    morceau('IDAT', compresse),
    morceau('IEND', new Uint8Array()),
  ];
  const png = new Uint8Array(parties.reduce((t, p) => t + p.length, 0));
  let o = 0;
  for (const p of parties) {
    png.set(p, o);
    o += p.length;
  }
  return png;
}
