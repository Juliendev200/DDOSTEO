import portrait from '../assets/photos/portrait.jpg';
import cabinet from '../assets/photos/cabinet.jpg';
import seance from '../assets/photos/seance.jpg';
import facade from '../assets/photos/facade.jpg';

export const photos = { portrait, cabinet, seance, facade };

export function dateFr(d: Date) {
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function nombreMots(texte = '') {
  return texte.replace(/[#>*_`\-\[\]()]/g, ' ').split(/\s+/).filter(Boolean).length;
}

export function tempsLecture(texte = '') {
  return Math.max(1, Math.round(nombreMots(texte) / 220));
}

export const prixFr = (n: number) => `${n} €`;
