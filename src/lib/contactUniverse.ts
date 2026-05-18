/**
 * Classification "univers" d'un contact / lead.
 * Utilisé pour filtrer transversalement : Prépa, Stage, Talents, Autre.
 */
export type Universe = 'prepa' | 'stage' | 'talents' | 'autre';

export const UNIVERSE_LABELS: Record<Universe, string> = {
  prepa: 'Prépa',
  stage: 'Stage',
  talents: 'Talents',
  autre: 'Autre',
};

const PREPA_PATTERNS = ['mpsi', 'pcsi', 'ecg', 'prepa', 'prépa', 'mp52'];
const TALENTS_PATTERNS = ['talents', 'school-talents', 'school_talents'];
const STAGE_PATTERNS = ['stage', 'summer-camp', 'pre-rentree', 'pré-rentrée', 'ascension', 'maths-app'];

const matchesAny = (s: string | null | undefined, patterns: string[]): boolean => {
  if (!s) return false;
  const lower = s.toLowerCase();
  return patterns.some(p => lower.includes(p));
};

/**
 * Classe un programme/slug seul.
 */
export const classifyProgram = (program: string | null | undefined): Universe | null => {
  if (!program) return null;
  if (matchesAny(program, TALENTS_PATTERNS)) return 'talents';
  if (matchesAny(program, STAGE_PATTERNS)) return 'stage';
  if (matchesAny(program, PREPA_PATTERNS)) return 'prepa';
  return null;
};

/**
 * Classe un contact en croisant plusieurs signaux.
 */
export const classifyContact = (input: {
  source?: string | null;
  programs_interested?: string[] | null;
  hasCandidature?: boolean;
  hasStageEnrollment?: boolean;
  candidaturePrograms?: string[];
}): Universe => {
  const { source, programs_interested, hasStageEnrollment, candidaturePrograms } = input;

  // Stage : signal fort = inscription stage payée/réservée
  if (hasStageEnrollment) return 'stage';
  if (matchesAny(source, ['stage_checkout', 'summer-camp'])) return 'stage';

  // Talents : source backfill/auto ou programme School Talents
  if (matchesAny(source, ['crm_talents', 'school-talents', 'school_talents', 'talents']))
    return 'talents';
  if ((programs_interested || []).some(p => matchesAny(p, TALENTS_PATTERNS))) return 'talents';
  if ((candidaturePrograms || []).some(p => matchesAny(p, TALENTS_PATTERNS))) return 'talents';

  // Prépa
  if ((programs_interested || []).some(p => matchesAny(p, PREPA_PATTERNS))) return 'prepa';
  if ((candidaturePrograms || []).some(p => matchesAny(p, PREPA_PATTERNS))) return 'prepa';
  if (matchesAny(source, PREPA_PATTERNS)) return 'prepa';

  return 'autre';
};
