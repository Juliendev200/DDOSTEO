import portrait from '../assets/photos/portrait.jpg';
import cabinet from '../assets/photos/cabinet.jpg';
import seance from '../assets/photos/seance.jpg';
import epaules from '../assets/photos/epaules.jpg';
import plaque from '../assets/photos/plaque.jpg';
import antony from '../assets/photos/antony.jpg';

export const photos = { portrait, cabinet, seance, epaules, plaque, antony };

/** Partie de la photo gardée quand elle est recadrée en largeur (pages motifs) : mains et table plutôt qu'un visage coupé. */
export const cadrage = { portrait: '50% 18%', cabinet: '50% 95%', seance: '50% 100%', epaules: '50% 50%' };

export function dateFr(d: Date) {
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ');
}

export function nombreMots(texte = '') {
  return texte.replace(/[#>*_`\-\[\]()]/g, ' ').split(/\s+/).filter(Boolean).length;
}

export function tempsLecture(texte = '') {
  return Math.max(1, Math.round(nombreMots(texte) / 220));
}

export const prixFr = (n: number) => `${n} €`;
