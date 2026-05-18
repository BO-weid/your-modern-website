// Normalisation et inférence du niveau scolaire d'un contact.
// Mappe les variantes hétérogènes de `contacts.classe` en 5 buckets stables.

export type NiveauBucket =
  | 'terminale'
  | 'premiere'
  | 'seconde_avant'
  | 'post_bac'
  | 'inconnu';

export interface NiveauBucketConfig {
  id: NiveauBucket;
  label: string;
  short: string;
  // Couleurs HSL via classes Tailwind utilitaires (hard-coded pour les badges CRM).
  badgeClass: string;
  dotClass: string;
  urgency: 'urgent' | 'soon' | 'later' | 'none' | 'unknown';
}

export const NIVEAU_BUCKETS: NiveauBucketConfig[] = [
  {
    id: 'terminale',
    label: 'Terminale (urgence)',
    short: 'Terminale',
    badgeClass: 'bg-red-500/15 text-red-300 border-red-500/40',
    dotClass: 'bg-red-500',
    urgency: 'urgent',
  },
  {
    id: 'premiere',
    label: 'Première',
    short: 'Première',
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
    dotClass: 'bg-orange-500',
    urgency: 'soon',
  },
  {
    id: 'seconde_avant',
    label: 'Seconde et avant',
    short: 'Seconde-',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/40',
    dotClass: 'bg-blue-500',
    urgency: 'later',
  },
  {
    id: 'post_bac',
    label: 'Post-Bac / CPGE',
    short: 'Post-Bac',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
    dotClass: 'bg-purple-500',
    urgency: 'none',
  },
  {
    id: 'inconnu',
    label: 'Niveau inconnu',
    short: 'Inconnu',
    badgeClass: 'bg-muted text-muted-foreground border-border',
    dotClass: 'bg-muted-foreground',
    urgency: 'unknown',
  },
];

export const NIVEAU_MAP: Record<NiveauBucket, NiveauBucketConfig> =
  NIVEAU_BUCKETS.reduce((acc, b) => {
    acc[b.id] = b;
    return acc;
  }, {} as Record<NiveauBucket, NiveauBucketConfig>);

const stripAccents = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Normalise une chaîne `classe` libre en bucket. */
export function normalizeNiveau(classe: string | null | undefined): NiveauBucket {
  if (!classe) return 'inconnu';
  const s = stripAccents(classe);
  if (!s) return 'inconnu';

  // Post-Bac / CPGE
  if (
    s.includes('post-bac') ||
    s.includes('post bac') ||
    s.includes('postbac') ||
    s.startsWith('cpge') ||
    s.includes('khube') ||
    s.includes('ecg') ||
    s.includes('mpsi') ||
    s.includes('pcsi') ||
    s.includes('bac +') ||
    s.includes('bac+') ||
    s.startsWith('cpes') ||
    s.startsWith('ecg2') ||
    s.includes('premiere annee') ||
    s.includes('deuxieme annee') ||
    s.includes('troisieme annee')
  ) {
    return 'post_bac';
  }

  // Terminale
  if (s.startsWith('term') || s === 'tle' || s === 't') return 'terminale';

  // Première
  if (s.startsWith('premiere') || s.startsWith('1ere') || s.startsWith('1ère') || s === '1e' || s === '1re') {
    return 'premiere';
  }

  // Seconde et avant
  if (
    s.startsWith('seconde') ||
    s === '2nde' ||
    s.startsWith('troisieme') ||
    s === '3e' ||
    s.startsWith('college') ||
    s.startsWith('quatrieme') ||
    s.startsWith('cinquieme')
  ) {
    return 'seconde_avant';
  }

  return 'inconnu';
}

const KEYWORD_PATTERNS: Array<{ bucket: NiveauBucket; re: RegExp }> = [
  { bucket: 'terminale', re: /\b(terminale?|tle|en\s*term)\b/i },
  { bucket: 'premiere', re: /\b(premi[eè]re|1[èe]re|1ere)\b/i },
  { bucket: 'seconde_avant', re: /\b(seconde|2nde|troisi[eè]me|3[eè]me|coll[eè]ge)\b/i },
  { bucket: 'post_bac', re: /\b(post[-\s]?bac|cpge|mpsi|pcsi|ecg|kh[uû]be|bac\s*\+\s*\d)\b/i },
];

/** Tente d'inférer un niveau depuis du texte libre (notes, call notes, etc.). */
export function inferNiveauFromText(text: string | null | undefined): NiveauBucket | null {
  if (!text) return null;
  for (const { bucket, re } of KEYWORD_PATTERNS) {
    if (re.test(text)) return bucket;
  }
  return null;
}

/**
 * Résout le niveau effectif d'un contact en combinant classe + sources textuelles.
 * Retourne {bucket, source} : source = 'classe' si DB, 'inferred' si déduit, 'unknown' sinon.
 */
export function resolveNiveau(opts: {
  classe?: string | null;
  texts?: Array<string | null | undefined>;
}): { bucket: NiveauBucket; source: 'classe' | 'inferred' | 'unknown' } {
  const fromClasse = normalizeNiveau(opts.classe);
  if (fromClasse !== 'inconnu') return { bucket: fromClasse, source: 'classe' };

  for (const t of opts.texts || []) {
    const inferred = inferNiveauFromText(t);
    if (inferred) return { bucket: inferred, source: 'inferred' };
  }
  return { bucket: 'inconnu', source: 'unknown' };
}

/** Valeur canonique à écrire dans `contacts.classe` quand on confirme un bucket. */
export const NIVEAU_CANONICAL_VALUE: Record<NiveauBucket, string | null> = {
  terminale: 'Terminale',
  premiere: 'Première',
  seconde_avant: 'Seconde',
  post_bac: 'Post-Bac',
  inconnu: null,
};
