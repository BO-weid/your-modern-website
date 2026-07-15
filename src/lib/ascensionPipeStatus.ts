/**
 * Pipe CRM Ascension — source de vérité des étapes (colonnes du kanban).
 * Les valeurs `id` correspondent au CHECK sur ascension_dossiers.stage en base.
 *
 * Le pipe est un tunnel À L'INTÉRIEUR du CRM prépa : un contact « bascule » en
 * Ascension (il sort des listes prépa) et avance de colonne en colonne.
 */

/** Slug programme qui identifie un lead Ascension dans interactions/candidatures. */
export const ASCENSION_PROGRAM_SLUG = 'ascension-prepa-2a';

export const ASCENSION_STAGES = [
  'brochure',
  'rdv',
  'plan_travail',
  'rdv_parents',
  'gagne',
  'perdu',
] as const;

export type AscensionStage = (typeof ASCENSION_STAGES)[number];

export interface AscensionStageConfig {
  id: AscensionStage;
  /** Libellé complet (en-tête de colonne, badge d'étape). */
  label: string;
  /** Libellé court (frise). */
  short: string;
  /** Pastille de couleur de la colonne (classe Tailwind bg-*). */
  dotClass: string;
  /** Badge d'étape (fond + texte, thème sombre du CRM). */
  badgeClass: string;
  /** Étape terminale (gagné / perdu). */
  terminal?: boolean;
}

export const ASCENSION_STAGE_CONFIG: AscensionStageConfig[] = [
  {
    id: 'brochure',
    label: 'Brochure',
    short: 'Brochure',
    dotClass: 'bg-blue-500',
    badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  },
  {
    id: 'rdv',
    label: 'RDV',
    short: 'RDV',
    dotClass: 'bg-amber-500',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  },
  {
    id: 'plan_travail',
    label: 'Plan de travail',
    short: 'Plan',
    dotClass: 'bg-violet-500',
    badgeClass: 'bg-violet-500/10 text-violet-400 border-violet-500/30',
  },
  {
    id: 'rdv_parents',
    label: 'RDV parents',
    short: 'RDV parents',
    dotClass: 'bg-pink-500',
    badgeClass: 'bg-pink-500/10 text-pink-400 border-pink-500/30',
  },
  {
    id: 'gagne',
    label: 'Gagné',
    short: 'Gagné',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    terminal: true,
  },
  {
    id: 'perdu',
    label: 'Perdu',
    short: 'Perdu',
    dotClass: 'bg-gray-500',
    badgeClass: 'bg-gray-500/10 text-gray-400 border-gray-500/30',
    terminal: true,
  },
];

/** Étapes de la « frise » (progression), hors terminales gagné/perdu. */
export const ASCENSION_FLOW_STAGES = ASCENSION_STAGE_CONFIG.filter((s) => !s.terminal);

export const ASCENSION_STAGE_ORDER: Record<AscensionStage, number> = ASCENSION_STAGES.reduce(
  (acc, id, i) => ({ ...acc, [id]: i }),
  {} as Record<AscensionStage, number>,
);

export function getAscensionStageConfig(stage: string | null | undefined): AscensionStageConfig {
  return ASCENSION_STAGE_CONFIG.find((s) => s.id === stage) ?? ASCENSION_STAGE_CONFIG[0];
}

export function isValidAscensionStage(stage: string): stage is AscensionStage {
  return (ASCENSION_STAGES as readonly string[]).includes(stage);
}

/** Comment un lead est entré dans le pipe. */
export type AscensionSourceEntry = 'brochure' | 'rappel' | 'manuel' | 'lemcal';

export const ASCENSION_SOURCE_LABELS: Record<AscensionSourceEntry, string> = {
  brochure: 'Brochure',
  rappel: 'Demande de rappel',
  manuel: 'Basculé à la main',
  lemcal: 'RDV lemcal',
};

export type AscensionProfil = 'carre' | 'cube';

export const ASCENSION_PROFIL_LABELS: Record<AscensionProfil, string> = {
  carre: 'Carré',
  cube: 'Cube',
};

/** Déduit carré/cube à partir du texte libre `contacts.classe` / `candidatures.niveau`. */
export function inferProfil(text: string | null | undefined): AscensionProfil | null {
  if (!text) return null;
  const t = text.toLowerCase();
  if (t.includes('cube') || t.includes('khûbe') || t.includes('khube') || t.includes('5/2')) return 'cube';
  if (t.includes('carré') || t.includes('carre') || t.includes('bac+2') || t.includes('2e année') || t.includes('2ème année'))
    return 'carre';
  return null;
}
