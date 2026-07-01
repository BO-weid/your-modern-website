// Calcule le niveau scolaire ACTUEL d'un lead à partir de son niveau initial
// et de sa date d'entrée dans la base, en fonction de la date d'aujourd'hui.
//
// Logique générique : chaque rentrée scolaire (1er septembre) franchie depuis
// la date d'entrée fait avancer le lead d'un niveau dans la séquence
// Seconde → Première → Terminale → Post-Bac (capé).
//
// Les autres niveaux (Post-Bac, inconnus, vides…) restent inchangés.

export type NiveauActuel = {
  /** Niveau initial tel qu'enregistré (chaîne brute conservée). */
  initial: string | null;
  /** Niveau recalculé à aujourd'hui. */
  actuel: string | null;
  /** True si le niveau a été promu (initial ≠ actuel). */
  promu: boolean;
  /** Nombre d'années scolaires écoulées depuis l'entrée. */
  annees: number;
};

const PROMOTION_CHAIN = ['Seconde', 'Première', 'Terminale', 'Post-Bac'] as const;

/** Renvoie l'année scolaire d'une date (sept = année N → renvoie N ; janv-août = N-1). */
function schoolYear(d: Date): number {
  return d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1;
}

/**
 * Libellé de l'année scolaire d'une date, ex. "2025/2026".
 * Bascule au 1er septembre : juillet 2026 → "2025/2026", septembre 2026 → "2026/2027".
 * Sert aux formulaires brochure pour ancrer le niveau déclaré à l'année en cours
 * (un « Terminale » saisi en juillet ≠ un « Terminale » saisi à la rentrée suivante).
 */
export function schoolYearLabel(now: Date = new Date()): string {
  const y = schoolYear(now);
  return `${y}/${y + 1}`;
}

function schoolYearsElapsed(entree: Date, now: Date): number {
  return Math.max(0, schoolYear(now) - schoolYear(entree));
}

/** Normalise un libellé de niveau brut vers un label canonique de la chaîne de promotion. */
function canonical(niveau: string | null | undefined): string | null {
  if (!niveau) return null;
  const s = niveau
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  if (!s) return null;
  if (s.startsWith('seconde') || s === '2nde') return 'Seconde';
  if (s.startsWith('premiere') || s.startsWith('1ere') || s.startsWith('1ère') || s === '1re') return 'Première';
  if (s.startsWith('term') || s === 'tle') return 'Terminale';
  if (s.includes('post-bac') || s.includes('post bac') || s.includes('postbac') || s.startsWith('bac+') || s.startsWith('cpge') || s.includes('mpsi') || s.includes('pcsi') || s.includes('ecg') || s.includes('khube')) {
    return 'Post-Bac';
  }
  return null;
}

export function computeNiveauActuel(
  niveauInitial: string | null | undefined,
  dateEntree: string | Date | null | undefined,
  now: Date = new Date(),
): NiveauActuel {
  const initial = niveauInitial ?? null;
  const canon = canonical(niveauInitial);

  if (!canon || !dateEntree) {
    return { initial, actuel: initial, promu: false, annees: 0 };
  }

  const entree = dateEntree instanceof Date ? dateEntree : new Date(dateEntree);
  if (isNaN(entree.getTime())) {
    return { initial, actuel: initial, promu: false, annees: 0 };
  }

  const annees = schoolYearsElapsed(entree, now);
  if (annees <= 0) {
    return { initial, actuel: initial, promu: false, annees: 0 };
  }

  const idx = PROMOTION_CHAIN.indexOf(canon as typeof PROMOTION_CHAIN[number]);
  if (idx < 0) {
    return { initial, actuel: initial, promu: false, annees };
  }

  const newIdx = Math.min(PROMOTION_CHAIN.length - 1, idx + annees);
  const actuel = PROMOTION_CHAIN[newIdx];
  return {
    initial,
    actuel,
    promu: actuel !== canon,
    annees,
  };
}
