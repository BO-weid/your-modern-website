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

const anyMatches = (arr: (string | null | undefined)[] | undefined, patterns: string[]): boolean => {
  if (!arr) return false;
  return arr.some(s => matchesAny(s, patterns));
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
 *
 * Priorité (du plus fort au plus faible) :
 *   1. Candidature soumise → univers du programme
 *   2. Interaction brochure téléchargée → univers de la brochure
 *   3. programs_interested (déclaratif formulaire)
 *   4. hasStageEnrollment → 'stage'
 *   5. source = stage_checkout / summer-camp → 'stage'
 *   6. source de type "lead form" prépa (mpsi/pcsi/prepa) → 'prepa'
 *   7. source = crm_talents_backfill ou autre marqueur talents SEUL → 'talents'
 *   8. Sinon → 'autre'
 *
 * Note : `crm_talents_backfill` est un MARQUEUR D'IMPORT (la ligne vient de la
 * table crm_talents). Il ne doit PAS écraser un signal d'intention prépa plus
 * récent (brochure prépa téléchargée, candidature MPSI déposée).
 */
export const classifyContact = (input: {
  source?: string | null;
  programs_interested?: string[] | null;
  hasCandidature?: boolean;
  hasStageEnrollment?: boolean;
  candidaturePrograms?: string[];
  brochurePrograms?: (string | null | undefined)[];
}): Universe => {
  const {
    source,
    programs_interested,
    hasStageEnrollment,
    candidaturePrograms,
    brochurePrograms,
  } = input;

  // 1. Candidature soumise — signal le plus fort
  if (anyMatches(candidaturePrograms, TALENTS_PATTERNS)) return 'talents';
  if (anyMatches(candidaturePrograms, STAGE_PATTERNS)) return 'stage';
  if (anyMatches(candidaturePrograms, PREPA_PATTERNS)) return 'prepa';

  // 2. Brochure téléchargée
  if (anyMatches(brochurePrograms, PREPA_PATTERNS)) return 'prepa';
  if (anyMatches(brochurePrograms, TALENTS_PATTERNS)) return 'talents';
  if (anyMatches(brochurePrograms, STAGE_PATTERNS)) return 'stage';

  // 3. programs_interested déclaratif
  if (anyMatches(programs_interested, PREPA_PATTERNS)) return 'prepa';
  if (anyMatches(programs_interested, TALENTS_PATTERNS)) return 'talents';
  if (anyMatches(programs_interested, STAGE_PATTERNS)) return 'stage';

  // 4-5. Stage
  if (hasStageEnrollment) return 'stage';
  if (matchesAny(source, ['stage_checkout', 'summer-camp'])) return 'stage';

  // 6. Source de type formulaire prépa explicite (avant talents pour éviter
  //    que crm_talents_backfill n'écrase un source prépa)
  if (matchesAny(source, PREPA_PATTERNS)) return 'prepa';

  // 7. Marqueur talents (import ou source talents) — fallback
  if (matchesAny(source, ['crm_talents', 'school-talents', 'school_talents', 'talents']))
    return 'talents';

  return 'autre';
};
