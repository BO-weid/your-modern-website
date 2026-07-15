/**
 * Classification "univers" d'un contact / lead.
 * Utilisé pour filtrer transversalement : Prépa, Stage, Talents, Autre.
 */
export type Universe = 'prepa' | 'ascension' | 'stage' | 'talents' | 'autre';

export const UNIVERSE_LABELS: Record<Universe, string> = {
  prepa: 'Prépa',
  ascension: 'Ascension',
  stage: 'Stage',
  talents: 'Talents',
  autre: 'Autre',
};

const PREPA_PATTERNS = ['mpsi', 'pcsi', 'ecg', 'prepa', 'prépa', 'mp52'];
const TALENTS_PATTERNS = ['talents', 'school-talents', 'school_talents'];
// Ascension = univers À PART (n'est PAS un stage). Testé avant prépa/stage car le
// slug `ascension-prepa-2a` contient « prepa ».
const ASCENSION_PATTERNS = ['ascension'];
const STAGE_PATTERNS = ['stage', 'summer-camp', 'pre-rentree', 'pré-rentrée', 'maths-app'];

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
 * Filière prépa : ECG (commerce) vs Scientifique (MPSI/PCSI/MP*).
 * Utilisé dans l'onglet Priorité Parcoursup pour prioriser le travail
 * (on ne traite pas un profil ECG et un profil scientifique de la même façon).
 * `null` = on ne sait pas (pas de signal prépa exploitable).
 */
export type PrepaTrack = 'ecg' | 'scientifique';

export const PREPA_TRACK_LABELS: Record<PrepaTrack, string> = {
  ecg: 'ECG',
  scientifique: 'Scientifique',
};

// On teste « scientifique » EN PREMIER : un slug comme `prepa-scientifique`
// ne contient pas « ecg », mais on garde l'ordre explicite pour éviter toute
// ambiguïté future (ex. un libellé mixte).
const SCIENTIFIQUE_PATTERNS = ['mpsi', 'pcsi', 'mp52', 'mp-52', 'mp_52', 'scientifique'];
const ECG_PATTERNS = ['ecg'];

const trackFromValue = (s: string | null | undefined): PrepaTrack | null => {
  if (!s) return null;
  const lower = s.toLowerCase();
  if (SCIENTIFIQUE_PATTERNS.some((p) => lower.includes(p))) return 'scientifique';
  if (ECG_PATTERNS.some((p) => lower.includes(p))) return 'ecg';
  return null;
};

const trackFromArray = (arr: (string | null | undefined)[] | undefined): PrepaTrack | null => {
  if (!arr) return null;
  for (const s of arr) {
    const t = trackFromValue(s);
    if (t) return t;
  }
  return null;
};

/**
 * Déduit la filière prépa (ECG / Scientifique) en croisant les signaux,
 * même ordre de priorité que classifyContact :
 *   1. Candidature déposée  2. Brochure téléchargée
 *   3. programs_interested  4. source
 */
export const classifyPrepaTrack = (input: {
  source?: string | null;
  programs_interested?: string[] | null;
  candidaturePrograms?: string[];
  brochurePrograms?: (string | null | undefined)[];
}): PrepaTrack | null => {
  return (
    trackFromArray(input.candidaturePrograms) ||
    trackFromArray(input.brochurePrograms) ||
    trackFromArray(input.programs_interested ?? undefined) ||
    trackFromValue(input.source)
  );
};

/**
 * Classe un programme/slug seul.
 */
export const classifyProgram = (program: string | null | undefined): Universe | null => {
  if (!program) return null;
  if (matchesAny(program, ASCENSION_PATTERNS)) return 'ascension';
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
  if (anyMatches(candidaturePrograms, ASCENSION_PATTERNS)) return 'ascension';
  if (anyMatches(candidaturePrograms, TALENTS_PATTERNS)) return 'talents';
  if (anyMatches(candidaturePrograms, STAGE_PATTERNS)) return 'stage';
  if (anyMatches(candidaturePrograms, PREPA_PATTERNS)) return 'prepa';

  // 2. Brochure téléchargée
  if (anyMatches(brochurePrograms, ASCENSION_PATTERNS)) return 'ascension';
  if (anyMatches(brochurePrograms, PREPA_PATTERNS)) return 'prepa';
  if (anyMatches(brochurePrograms, TALENTS_PATTERNS)) return 'talents';
  if (anyMatches(brochurePrograms, STAGE_PATTERNS)) return 'stage';

  // 3. programs_interested déclaratif
  if (anyMatches(programs_interested, ASCENSION_PATTERNS)) return 'ascension';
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

/**
 * Année visée par une candidature PRÉPA : 1ʳᵉ année / 2ᵉ année / Khûbe.
 *
 * À NE PAS confondre avec `contact.classe` (Terminale / Première / CPGE) qui est
 * ce que la personne a DÉCLARÉ comme niveau actuel. Ici on lit « pourquoi elle
 * candidate » directement dans son dossier (champ `niveau` de la candidature) :
 *   - terminale            → entrée en 1ʳᵉ année
 *   - bac+1 (réorientation)→ entrée en 1ʳᵉ année
 *   - bac+2 (admission directe 2ᵉ année) → 2ᵉ année
 *   - cube (ou 5/2)        → Khûbe
 * `null` = pas de candidature prépa exploitable.
 */
export type CandidatureYear = 'premiere' | 'deuxieme' | 'khube';

export const CANDIDATURE_YEAR_LABELS: Record<CandidatureYear, string> = {
  premiere: '1ʳᵉ année',
  deuxieme: '2ᵉ année',
  khube: 'Khûbe',
};

// Mappe la valeur brute du champ `niveau` d'une candidature vers l'année visée.
// Ordre des tests : Khûbe > 2ᵉ année > 1ʳᵉ année (le plus spécifique d'abord).
const candidatureYearFromNiveau = (niveau: string | null | undefined): CandidatureYear | null => {
  if (!niveau) return null;
  const v = niveau.toLowerCase().replace(/\s+/g, '');
  if (!v) return null;
  if (v.includes('cube') || v.includes('khube') || v.includes('khûbe') || v === '5/2') return 'khube';
  if (
    v.includes('bac+2') || v.includes('bac2') ||
    v.includes('deuxieme') || v.includes('2eme') || v.includes('2eannee') ||
    v.includes('carre')
  ) return 'deuxieme';
  if (
    v.includes('terminale') || v.includes('bac+1') || v.includes('bac1') ||
    v.includes('premiere') || v.includes('1ere') || v.includes('1re')
  ) return 'premiere';
  return null;
};

export interface CandidatureYearInput {
  niveau?: string | null;
  status?: string | null;
  program?: string | null;
  created_at?: string | null;
}

/**
 * Choisit l'année visée la plus pertinente parmi les candidatures d'un contact.
 * On ne regarde que les candidatures PRÉPA (le champ `niveau` côté Talents a un
 * sens différent). Priorité : la candidature « en cours » (partielle — celle que
 * l'utilisatrice consulte), puis la plus récente.
 */
export const classifyCandidatureYear = (
  candidatures: CandidatureYearInput[] | undefined,
): CandidatureYear | null => {
  if (!candidatures || candidatures.length === 0) return null;
  const prepaCands = candidatures.filter((c) => classifyProgram(c.program) === 'prepa');
  if (prepaCands.length === 0) return null;
  const sorted = [...prepaCands].sort((a, b) => {
    const aEnCours = a.status === 'en_cours' ? 1 : 0;
    const bEnCours = b.status === 'en_cours' ? 1 : 0;
    if (aEnCours !== bEnCours) return bEnCours - aEnCours;
    const at = a.created_at ? new Date(a.created_at).getTime() : 0;
    const bt = b.created_at ? new Date(b.created_at).getTime() : 0;
    return bt - at;
  });
  for (const c of sorted) {
    const y = candidatureYearFromNiveau(c.niveau);
    if (y) return y;
  }
  return null;
};
