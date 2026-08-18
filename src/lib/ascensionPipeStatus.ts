/**
 * Pipe CRM Ascension — source de vérité des étapes (colonnes du kanban).
 * Les valeurs `id` correspondent au CHECK sur ascension_dossiers.stage en base.
 *
 * Le pipe est un tunnel À L'INTÉRIEUR du CRM prépa : un contact « bascule » en
 * Ascension (il sort des listes prépa) et avance de colonne en colonne.
 *
 * REFONTE v2 (août 2026, décisions Bénédicte) :
 *   Brochure → Lead marketing → RDV → Réflexion → Gagné · Vivier · Perdu
 *   - « Lead marketing » (nouveau) : a manifesté un intérêt, à travailler par mail.
 *     Passage depuis Brochure À LA MAIN (pas d'automatisme).
 *   - « Plan de travail » fusionné dans « Réflexion » (le plan est envoyé, il décide).
 *   - « RDV parents » → « Réflexion » (faisait doublon avec RDV).
 *   - « Vivier » (nouveau, 3ᵉ issue) : perdu MAIS réactivable — c'est le pool
 *     marketing pour les produits connexes (stage, prépa, Daily English). Un perdu
 *     ne doit jamais devenir un fond de tiroir introuvable.
 */

/** Slug programme qui identifie un lead Ascension dans interactions/candidatures. */
export const ASCENSION_PROGRAM_SLUG = 'ascension-prepa-2a';

export const ASCENSION_STAGES = [
  'brochure',
  'lead_marketing',
  'rdv',
  'reflexion',
  'gagne',
  'vivier',
  'perdu',
] as const;

export type AscensionStage = (typeof ASCENSION_STAGES)[number];

export interface AscensionStageConfig {
  id: AscensionStage;
  /** Libellé complet (en-tête de colonne, badge d'étape). */
  label: string;
  /** Libellé court (frise). */
  short: string;
  /** À quoi sert cette colonne — affiché en aide sous l'en-tête. */
  hint?: string;
  /** Pastille de couleur de la colonne (classe Tailwind bg-*). */
  dotClass: string;
  /** Badge d'étape (fond + texte, thème sombre du CRM). */
  badgeClass: string;
  /** Étape terminale (gagné / vivier / perdu) — hors frise de progression. */
  terminal?: boolean;
}

export const ASCENSION_STAGE_CONFIG: AscensionStageConfig[] = [
  {
    id: 'brochure',
    label: 'Brochure',
    short: 'Brochure',
    hint: 'A téléchargé la brochure',
    dotClass: 'bg-blue-500',
    badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  },
  {
    id: 'lead_marketing',
    label: 'Lead marketing',
    short: 'Lead mkt',
    hint: 'Intéressé — à travailler par mail',
    dotClass: 'bg-cyan-500',
    badgeClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
  },
  {
    id: 'rdv',
    label: 'RDV',
    short: 'RDV',
    hint: 'Rendez-vous calé ou fait',
    dotClass: 'bg-amber-500',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  },
  {
    id: 'reflexion',
    label: 'Réflexion',
    short: 'Réflexion',
    hint: 'A son plan de travail, il décide',
    dotClass: 'bg-violet-500',
    badgeClass: 'bg-violet-500/10 text-violet-400 border-violet-500/30',
  },
  {
    id: 'gagne',
    label: 'Gagné',
    short: 'Gagné',
    hint: 'Inscrit',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    terminal: true,
  },
  {
    id: 'vivier',
    label: 'Vivier',
    short: 'Vivier',
    hint: 'Pas maintenant — à réactiver',
    dotClass: 'bg-orange-500',
    badgeClass: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    terminal: true,
  },
  {
    id: 'perdu',
    label: 'Perdu',
    short: 'Perdu',
    hint: 'Définitivement hors cible',
    dotClass: 'bg-gray-500',
    badgeClass: 'bg-gray-500/10 text-gray-400 border-gray-500/30',
    terminal: true,
  },
];

/** Étapes de la « frise » (progression), hors issues gagné/vivier/perdu. */
export const ASCENSION_FLOW_STAGES = ASCENSION_STAGE_CONFIG.filter((s) => !s.terminal);

/** Les trois issues de fin de tunnel. */
export const ASCENSION_OUTCOME_STAGES = ASCENSION_STAGE_CONFIG.filter((s) => s.terminal);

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

/** Étape « sortie du tunnel » (vivier ou perdu) → on demande un motif. */
export function isAscensionLostStage(stage: string | null | undefined): boolean {
  return stage === 'vivier' || stage === 'perdu';
}

/* --------------------------------------------------------------------------
   Sortie de tunnel : POURQUOI on ne l'a pas signé, et QUOI lui proposer.
   C'est ce qui rend le vivier exploitable en campagne mail (on segmente sur
   le motif + le produit à pousser) au lieu d'un « perdu » fourre-tout.
   -------------------------------------------------------------------------- */

export const ASCENSION_PERTE_MOTIFS = [
  { id: 'prix', label: 'Budget' },
  { id: 'timing', label: 'Pas le bon moment' },
  { id: 'autre_prepa', label: 'A choisi une autre prépa' },
  { id: 'profil', label: 'Pas le bon profil' },
  { id: 'sans_reponse', label: 'Sans réponse' },
  { id: 'autre', label: 'Autre' },
] as const;

export type AscensionPerteMotif = (typeof ASCENSION_PERTE_MOTIFS)[number]['id'];

export function getPerteMotifLabel(id: string | null | undefined): string | null {
  return ASCENSION_PERTE_MOTIFS.find((m) => m.id === id)?.label ?? null;
}

/** Produits connexes à proposer à un lead du vivier (descente de gamme / report). */
export const ASCENSION_RELANCE_PRODUITS = [
  { id: 'stage_maths', label: 'Stage de maths' },
  { id: 'prepa_weid', label: 'Prépa WeiD' },
  { id: 'daily_english', label: 'Daily English' },
  { id: 'ascension_plus_tard', label: 'Ascension, plus tard' },
  { id: 'rien', label: 'Rien' },
] as const;

export type AscensionRelanceProduit = (typeof ASCENSION_RELANCE_PRODUITS)[number]['id'];

export function getRelanceProduitLabel(id: string | null | undefined): string | null {
  return ASCENSION_RELANCE_PRODUITS.find((p) => p.id === id)?.label ?? null;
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
