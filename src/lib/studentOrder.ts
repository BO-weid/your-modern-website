// Ordre éditorial des réussites individuelles, appliqué côté client.
// Les pages lisent student_results depuis Supabase (triées par sort_order) ; ce
// helper réordonne l'affichage par mot-clé du nom, sans dépendre du sort_order
// en base (donc aucune migration / action Supabase nécessaire pour l'ordre).
//
// Les étudiants non listés conservent leur ordre d'origine (tri stable) et
// passent après ceux qui sont listés.

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Page « Nos résultats » : carrés d'abord, puis khûbes.
//   Hajeri · Clara · Brisemur  (carrés)
//   Lazare · Jeanne · Jaimé
//   Yanis · Lili Rose · Benjamin
//   Fouad · Louis
export const RESULTATS_ORDER = [
  'hajeri', 'clara', 'brisemur',
  'lazare', 'jeanne', 'jaime',
  'yanis', 'lili', 'benjamin',
  'fouad', 'louis',
];

// Page « Classe de khûbe » : mêmes khûbes, même répartition.
export const KHUBE_ORDER = [
  'lazare', 'jeanne', 'jaime',
  'yanis', 'lili', 'benjamin',
  'fouad', 'louis',
];

export function orderByName<T extends { student_name: string }>(
  students: T[],
  keywords: string[],
): T[] {
  const rank = (name: string) => {
    const n = normalize(name);
    const i = keywords.findIndex((k) => n.includes(k));
    return i === -1 ? keywords.length : i;
  };
  // Array.prototype.sort est stable : les non listés gardent leur ordre DB.
  return [...students].sort((a, b) => rank(a.student_name) - rank(b.student_name));
}
