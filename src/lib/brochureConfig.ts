/**
 * Centralized brochure programs configuration.
 * Single source of truth for slugs, aliases, filenames, and display names.
 */

export interface BrochureProgram {
  /** Canonical slug used by the Edge Function and forms */
  slug: string;
  /** Display name */
  label: string;
  /** PDF filename in /public/brochures/ and Supabase storage bucket */
  filename: string;
  /** Whether the local PDF is available in public/brochures */
  available: boolean;
}

/** All brochure programs with their canonical slugs */
export const BROCHURE_PROGRAMS: BrochureProgram[] = [
  { slug: 'prepa-ecg', label: 'Brochure Prépa ECG', filename: 'brochure-prepa-ecg.pdf', available: true },
  { slug: 'school-talents', label: 'Brochure WeiD School Talents', filename: 'Brochure_WeiD_School_Talents.pdf', available: true },
  { slug: 'prepa-scientifique', label: 'Brochure Prépa Scientifique', filename: 'brochure-prepa-scientifique.pdf', available: true },
  { slug: 'programme-officiel-mpsi', label: 'Programme officiel MPSI', filename: 'programme-officiel-mpsi.pdf', available: false },
  { slug: 'programme-officiel-ecg', label: 'Programme officiel ECG', filename: 'programme-officiel-ecg.pdf', available: false },
  { slug: 'comparatif-sportifs', label: 'Comparatif formations sportifs de haut niveau', filename: 'comparatif-formations-sportifs.pdf', available: true },
  { slug: 'summer-camp', label: 'Summer Camp WeiD', filename: 'PLAQUETTE_SUMMERCAMP_WEID.pdf', available: false },
];

/** Map of aliases → canonical slug */
const SLUG_ALIASES: Record<string, string> = {
  // Common aliases from blog tags, old URLs, etc.
  'ecg': 'prepa-ecg',
  'prepa-mpsi': 'prepa-scientifique',
  'mpsi': 'prepa-scientifique',
  'talents': 'school-talents',
  'weid-school-talents': 'school-talents',
  'prepa-ecg-cube': 'prepa-ecg',
  // Identity mappings (canonical slugs map to themselves)
  ...Object.fromEntries(BROCHURE_PROGRAMS.map(p => [p.slug, p.slug])),
};

/**
 * Resolves any slug (including aliases) to the canonical slug.
 * Returns undefined if the slug is not recognized.
 */
export function resolveProgramSlug(input: string | null | undefined): string | undefined {
  if (!input) return undefined;
  return SLUG_ALIASES[input.toLowerCase().trim()];
}

/**
 * Gets the brochure program config for any slug (including aliases).
 * Returns undefined if not found.
 */
export function getBrochureByProgram(input: string | null | undefined): BrochureProgram | undefined {
  const canonical = resolveProgramSlug(input);
  if (!canonical) return undefined;
  return BROCHURE_PROGRAMS.find(p => p.slug === canonical);
}

/** Base URL for local brochure PDFs */
const STORAGE_URL = '/brochures';

/**
 * Returns the same-origin URL for a brochure PDF file.
 * Appends __lovable_token if present in the current URL (for preview env).
 */
export function getBrochureUrl(filename: string): string {
  const url = `${STORAGE_URL}/${encodeURIComponent(filename)}`;
  const token = new URLSearchParams(window.location.search).get('__lovable_token');
  return token ? `${url}?__lovable_token=${encodeURIComponent(token)}` : url;
}

/**
 * Returns the same-origin PDF URL for a given program slug (including aliases).
 * Returns null if the program is not found or not available.
 */
export function getBrochureUrlByProgram(input: string | null | undefined): string | null {
  const program = getBrochureByProgram(input);
  if (!program || !program.available) return null;
  return getBrochureUrl(program.filename);
}

/** Programs list for the select dropdown in BrochureRequestForm */
export const BROCHURE_SELECT_OPTIONS = BROCHURE_PROGRAMS
  .filter(p => p.slug !== 'summer-camp') // summer-camp not shown in general form
  .map(p => ({ value: p.slug, label: p.label }));
