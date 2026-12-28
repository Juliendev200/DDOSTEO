// Dessine les illustrations des articles de blog (créations originales, aux couleurs du site).
// Usage : node scripts/generer-illustrations.mjs
// Une vraie photo peut remplacer n'importe quel fichier de src/assets/articles/ (même nom, format 1200 × 630).
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const C = {
  papier: '#FDFBF7', sableClair: '#F3E9DA', sable: '#E4D2B7', gres: '#B99B72',
  mousse: '#34503A', mousseClair: '#6F8A6B', encre: '#2A241F', argile: '#6A5D51', accent: '#B8603F',
};
const PEAU = ['#D9A47C', '#8F5E40', '#E6B896', '#B97F58'];

// Membre : ligne épaisse aux articulations arrondies
const membre = (points, epaisseur, couleur) =>
  `<polyline points="${points.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${couleur}" stroke-width="${epaisseur}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rond = (x, y, r, couleur, plus = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${couleur}" ${plus}/>`;
const bloc = (x, y, w, h, r, couleur, plus = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${couleur}" ${plus}/>`;
const trait = (d, couleur, e = 6, plus = '') => `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round" ${plus}/>`;
const pointille = 'stroke-dasharray="2 16"';
const sol = (y) => bloc(0, y, 1200, 630 - y, 0, C.sable);

const scenes = {
  lumbago: (p = PEAU[0]) => `
    ${sol(522)}${bloc(250, 504, 480, 22, 11, C.mousseClair)}
    ${bloc(735, 330, 235, 20, 8, C.gres)}${bloc(950, 150, 20, 372, 8, C.gres)}${bloc(745, 345, 16, 178, 6, C.gres)}
    ${membre([[640, 462], [672, 304]], 58, C.argile)}${membre([[672, 302], [880, 302]], 50, C.argile)}${membre([[898, 300], [902, 262]], 34, C.encre)}
    ${membre([[425, 462], [640, 462]], 82, C.mousse)}
    ${membre([[372, 458], [400, 460]], 34, p)}${rond(330, 452, 46, p)}
    <path d="M330 406 A46 46 0 0 0 330 498 A60 60 0 0 1 330 406Z" fill="${C.encre}"/>
    ${membre([[440, 452], [500, 492], [566, 436]], 28, p)}`,

  ecran: (p = PEAU[1]) => `
    ${sol(562)}
    ${bloc(352, 432, 170, 22, 11, C.gres)}${bloc(346, 236, 22, 200, 11, C.gres)}${bloc(428, 450, 16, 92, 4, C.gres)}${bloc(370, 540, 132, 18, 9, C.gres)}
    ${membre([[438, 398], [600, 398]], 60, C.argile)}${membre([[600, 398], [600, 520]], 46, C.argile)}${membre([[604, 544], [650, 546]], 32, C.encre)}
    ${membre([[438, 250], [438, 392]], 86, C.mousse)}
    ${membre([[444, 182], [440, 206]], 34, p)}${rond(452, 140, 48, p)}
    <path d="M462 92 A48 48 0 1 0 424 180 Q418 128 470 116 Q474 100 462 92Z" fill="${C.encre}"/>
    ${bloc(560, 346, 400, 18, 6, C.encre)}${bloc(915, 362, 18, 200, 4, C.encre)}
    ${membre([[438, 252], [440, 328], [600, 326]], 30, C.mousseClair)}${membre([[600, 326], [628, 328]], 24, p)}
    ${bloc(612, 336, 90, 10, 5, C.gres)}
    <path d="M806 132 L826 128 L826 306 L806 302Z" fill="${C.argile}"/><path d="M798 134 L808 132 L808 302 L798 300Z" fill="${C.papier}"/>
    ${bloc(822, 210, 14, 130, 4, C.argile)}${bloc(790, 336, 80, 12, 5, C.argile)}
    ${trait('M512 138 H782', C.accent, 6, pointille)}`,

  oreiller: (p = PEAU[2]) => `
    ${rond(1010, 130, 52, C.papier)}${rond(1034, 116, 46, C.sableClair)}
    ${bloc(150, 440, 900, 90, 22, C.papier)}${bloc(150, 500, 900, 60, 14, C.gres)}${bloc(170, 556, 30, 50, 6, C.argile)}${bloc(1000, 556, 30, 50, 6, C.argile)}
    ${bloc(214, 384, 236, 66, 32, C.sable, `stroke="${C.gres}" stroke-width="4"`)}
    ${membre([[380, 336], [440, 342]], 40, p)}${rond(334, 330, 58, p)}
    <path d="M334 272 A58 58 0 1 0 352 385 Q388 350 372 300 Q360 276 334 272Z" fill="${C.argile}"/>
    ${membre([[492, 366], [660, 372]], 140, C.gres)}
    <path d="M600 292 Q760 268 900 330 Q985 350 996 440 L600 440Z" fill="${C.mousse}"/>
    <path d="M600 292 Q626 366 600 440 L636 440 Q662 366 636 288Z" fill="${C.mousseClair}"/>
    ${trait('M340 332 H930', C.accent, 7, pointille)}`,

  torticolis: (p = PEAU[3]) => `
    <path d="M330 630 Q340 440 500 410 L700 410 Q860 440 870 630Z" fill="${C.mousse}"/>
    <path d="M548 330 H652 V410 Q600 462 548 410Z" fill="${p}"/><path d="M548 352 Q600 396 652 352 V372 Q600 416 548 372Z" fill="${C.encre}" opacity="0.14"/>
    <g opacity="0.28"><ellipse cx="528" cy="238" rx="74" ry="94" fill="${p}"/><ellipse cx="672" cy="238" rx="74" ry="94" fill="${p}"/></g>
    <ellipse cx="600" cy="236" rx="80" ry="100" fill="${p}"/>
    <path d="M518 250 Q500 120 600 118 Q700 120 682 250 Q676 186 640 174 Q580 196 540 182 Q522 206 518 250Z" fill="${C.encre}"/>
    ${trait('M424 300 Q600 408 776 300', C.accent, 9)}
    ${trait('M424 300 l8 34 M424 300 l36 0', C.accent, 9)}${trait('M776 300 l-8 34 M776 300 l-36 0', C.accent, 9)}`,

  stress: (p = PEAU[0]) => `
    ${sol(540)}<ellipse cx="600" cy="540" rx="260" ry="30" fill="${C.gres}"/>
    ${membre([[560, 440], [410, 492], [640, 522]], 62, C.argile)}${membre([[640, 440], [790, 492], [570, 522]], 62, C.argile)}
    <path d="M520 262 Q600 236 680 262 L668 470 Q600 492 532 470Z" fill="${C.mousse}" stroke="${C.mousse}" stroke-width="26" stroke-linejoin="round"/>
    ${membre([[600, 210], [600, 244]], 40, p)}${rond(600, 160, 56, p)}
    <path d="M542 168 Q536 98 600 98 Q664 98 658 168 Q646 130 600 132 Q554 130 542 168Z" fill="${C.argile}"/>
    ${trait('M574 164 q9 8 18 0 M608 164 q9 8 18 0', C.encre, 4)}
    ${trait('M540 372 A66 66 0 0 1 660 372 M508 356 A104 104 0 0 1 692 356', C.papier, 6, pointille)}
    ${membre([[690, 276], [742, 372], [622, 402]], 34, C.mousseClair)}${rond(612, 404, 20, p)}
    ${membre([[510, 276], [452, 380], [436, 462]], 34, C.mousseClair)}${rond(436, 470, 20, p)}`,

  genou: (p = PEAU[1]) => `
    <path d="M0 440 Q260 330 520 430 T1200 380 V630 H0Z" fill="${C.sable}"/><path d="M0 548 Q400 520 1200 552 V630 H0Z" fill="${C.gres}"/>
    ${membre([[624, 210], [540, 262], [470, 220]], 28, p)}
    ${membre([[590, 338], [520, 432]], 54, C.argile)}${membre([[520, 432], [396, 424]], 38, p)}${membre([[384, 420], [372, 464]], 32, C.encre)}
    ${membre([[630, 214], [592, 330]], 82, C.mousse)}
    ${membre([[596, 338], [716, 396]], 58, C.argile)}${membre([[716, 396], [696, 508]], 40, p)}${membre([[698, 530], [744, 532]], 32, C.encre)}
    ${membre([[640, 152], [634, 176]], 34, p)}${rond(652, 118, 46, p)}
    <path d="M664 72 A46 46 0 1 0 620 152 Q612 108 676 98 Q678 80 664 72Z" fill="${C.encre}"/>
    ${membre([[636, 214], [668, 300], [760, 268]], 30, p)}
    ${rond(716, 398, 50, 'none', `stroke="${C.accent}" stroke-width="8"`)}${rond(716, 398, 70, 'none', `stroke="${C.accent}" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"`)}`,

  grossesse: (p = PEAU[2]) => `
    ${bloc(150, 60, 900, 510, 34, C.papier, `stroke="${C.gres}" stroke-width="10"`)}
    ${bloc(196, 120, 190, 250, 44, C.sable, `stroke="${C.gres}" stroke-width="4"`)}
    ${membre([[668, 262], [812, 300], [940, 236]], 60, C.mousseClair)}${membre([[950, 230], [972, 252]], 34, p)}
    <ellipse cx="800" cy="356" rx="98" ry="46" fill="${C.gres}"/>
    ${membre([[660, 278], [790, 418], [934, 376]], 64, C.mousse)}${membre([[948, 370], [970, 396]], 34, p)}
    <ellipse cx="560" cy="438" rx="112" ry="42" fill="${C.gres}"/>
    ${membre([[444, 240], [660, 262]], 108, C.mousse)}${rond(568, 326, 78, C.mousse)}
    ${membre([[362, 236], [408, 238]], 38, p)}${rond(318, 238, 56, p)}
    <path d="M330 183 Q246 170 246 246 Q250 306 322 294 Q280 250 330 183Z" fill="${C.argile}"/><path d="M262 214 Q196 214 214 296 Q240 286 262 262Z" fill="${C.argile}"/>
    ${membre([[446, 262], [470, 356], [548, 334]], 30, p)}`,

  bebe: (p = PEAU[0]) => `
    ${sol(500)}<ellipse cx="600" cy="520" rx="470" ry="62" fill="${C.mousseClair}"/><ellipse cx="600" cy="516" rx="420" ry="48" fill="${C.papier}"/>
    ${membre([[440, 470], [352, 486], [306, 456]], 48, C.gres)}${rond(298, 446, 24, p)}
    <path d="M396 470 Q392 384 500 384 Q600 380 660 420 L672 496 Q520 512 420 500 Q398 494 396 470Z" fill="${C.gres}"/>
    ${membre([[640, 440], [672, 502], [738, 504]], 38, C.gres)}${rond(752, 504, 20, p)}
    ${rond(704, 356, 74, p)}<path d="M638 330 Q650 276 712 282 Q676 296 664 340Z" fill="${C.argile}"/>${rond(690, 366, 13, C.accent, 'opacity="0.35"')}
    ${rond(738, 344, 6, C.encre)}${trait('M734 376 q14 10 26 -2', C.encre, 4)}
    ${rond(880, 470, 42, C.accent)}${trait('M842 456 Q880 486 920 456', C.papier, 6)}
    ${bloc(968, 440, 66, 66, 10, C.mousse)}${bloc(986, 458, 30, 30, 15, C.sable)}
    ${rond(170, 482, 26, C.accent)}${trait('M190 494 L236 516', C.gres, 14)}
    ${trait('M800 300 Q850 330 868 396', C.accent, 6, pointille)}`,

  seniors: (p = PEAU[2]) => `
    ${sol(556)}${bloc(110, 90, 190, 230, 10, C.papier, `stroke="${C.gres}" stroke-width="8"`)}${trait('M205 90 V320 M110 205 H300', C.gres, 6)}
    ${membre([[512, 366], [470, 456], [376, 470]], 50, C.argile)}${membre([[366, 470], [356, 508]], 32, C.encre)}
    ${membre([[518, 366], [524, 510]], 52, C.argile)}${membre([[528, 540], [574, 542]], 32, C.encre)}
    ${membre([[512, 226], [516, 352]], 88, C.mousse)}
    ${membre([[516, 160], [514, 184]], 34, p)}${rond(524, 120, 47, p)}
    <path d="M536 74 A47 47 0 1 0 496 160 Q486 112 546 98 Q550 82 536 74Z" fill="#CFC6BB"/>
    ${bloc(706, 268, 20, 290, 8, C.gres)}${bloc(706, 412, 168, 20, 8, C.gres)}${bloc(850, 428, 18, 130, 6, C.gres)}
    ${bloc(700, 262, 34, 22, 10, C.argile)}
    ${membre([[516, 230], [588, 306], [690, 262]], 30, C.mousseClair)}${rond(708, 256, 18, p)}
    ${trait('M330 430 Q318 470 334 510', C.accent, 6, pointille)}`,
};

await mkdir('src/assets/articles', { recursive: true });
for (const [nom, scene] of Object.entries(scenes)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="${C.sableClair}"/>${scene()}</svg>`;
  await sharp(Buffer.from(svg)).png({ palette: true }).toFile(`src/assets/articles/${nom}.png`);
}
console.log(`${Object.keys(scenes).length} illustrations générées.`);
