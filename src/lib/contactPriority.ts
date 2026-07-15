import type { NiveauBucket } from '@/lib/niveau';

/**
 * Détermine si un lead entre dans la « Priorité Parcoursup » (étoile ⭐).
 *
 * PHILOSOPHIE (funnel) : la Priorité Parcoursup est le STADE 2 du funnel —
 * les leads FORTS qu'on doit avoir en tête : candidature partielle, JPO passée
 * sans suite. Le stade 1 (simple demande de brochure, même « chaude ») se
 * travaille dans l'onglet Brochures (cycle d'appels + mail de relance → JPO)
 * et n'entre PAS ici : c'est en franchissant un palier (JPO, candidature)
 * qu'un lead brochure monte en Priorité.
 *
 * Une étoile peut être :
 *  - manuelle (`contact.is_priority`) — toggle utilisateur
 *  - automatique selon des conditions métier
 *
 * Conditions automatiques (au moins UNE) :
 *  1. JPO passée sans suite : inscrit à une JPO `event_date < now`,
 *     ET pas candidat, ET pas perdu.
 *  2. Candidature non terminée : `submitted_at IS NULL` OU `status = 'en_cours'`.
 *  3. Candidature gagnée (soi ou foyer) / marqué « Parti ailleurs » : conservés
 *     dans la liste pour alimenter les compteurs Gagné / Perdu.
 *
 * GARDE-FOU NIVEAU : une Seconde ou Première DÉCLARÉE (contact.classe) est un
 * vivier 2027+, pas du Parcoursup — elle n'entre en Priorité que sur étoile
 * manuelle ou candidature (partielle/gagnée). La JPO seule ne suffit pas.
 *
 * Si `priorityDismissedAt` est défini, la priorité (automatique OU manuelle)
 * est masquée tant que l'utilisateur ne ré-active pas le contact.
 */

export interface PrioritySignals {
  isManualPriority: boolean;
  hasPastJpo: boolean;
  hasFutureJpo: boolean;
  hasCandidature: boolean;
  hasPartialCandidature?: boolean;
  /** Candidature gagnée (soumise/aboutie) — soi OU un membre du foyer. */
  hasWonCandidature?: boolean;
  isLost: boolean;
  brochureQualification?: string | null; // 'hot' | 'warm' | 'cold' | null
  brochureManualToFollow?: boolean;
  brochureCallStatus?: string | null; // pour détecter 'follow_up' dérivé
  priorityDismissedAt?: Date | null;
  /**
   * Bucket de niveau à l'INSTANT T — `promoteNiveauBucket(normalizeNiveau(classe), classe_annee)`.
   * `premiere` / `seconde_avant` : exclusion (sauf manual / candidature).
   * Omis ou `inconnu` : pas d'exclusion (peut être un Terminale non qualifié).
   * Grâce à la promotion, une Première 2025/2026 entre automatiquement dans
   * les cibles Parcoursup à la rentrée 2026.
   */
  niveauBucket?: NiveauBucket | null;
}

export interface PriorityResult {
  isPriority: boolean;
  reasons: string[];
  /** Raisons codées, utilisables pour filtrage. */
  reasonCodes: PriorityReasonCode[];
}

export type PriorityReasonCode =
  | 'manual'
  | 'past_jpo'
  | 'partial_candidature'
  | 'won_candidature'
  | 'manual_lost';

const REASON_LABELS: Record<PriorityReasonCode, string> = {
  manual: 'Marqué ⭐ manuellement',
  past_jpo: 'JPO passée sans suite',
  partial_candidature: 'Candidature non terminée',
  won_candidature: 'Candidature gagnée',
  manual_lost: 'Marqué « Parti ailleurs »',
};

// Raisons qui suffisent à faire entrer une Seconde/Première déclarée :
// un geste humain explicite (étoile, perdu) ou un signal candidature.
const SEC_PREM_ALLOWED: ReadonlySet<PriorityReasonCode> = new Set([
  'manual',
  'partial_candidature',
  'won_candidature',
  'manual_lost',
]);

export function computeContactPriority(s: PrioritySignals): PriorityResult {
  let codes: PriorityReasonCode[] = [];

  if (s.isManualPriority) codes.push('manual');

  // 1. JPO passée sans suite
  if (s.hasPastJpo && !s.hasCandidature && !s.isLost && !s.hasFutureJpo) {
    codes.push('past_jpo');
  }

  // 2. Candidature non terminée (partielle ou status en_cours)
  if (s.hasPartialCandidature && !s.isLost) codes.push('partial_candidature');

  // 2bis. Candidature GAGNÉE (soumise/aboutie, soi ou foyer) : on garde le
  //   contact visible dans la liste Priorité Parcoursup pour qu'il y soit
  //   compté « Gagné ». Sans ça, une candidature complète sortirait de la liste
  //   (elle n'est plus « partielle » et n'a pas d'autre raison de priorité).
  if (s.hasWonCandidature && !s.isLost) codes.push('won_candidature');

  // 3. Marqué manuellement « Perdu » via la croix Parcoursup :
  //    on garde le contact dans la liste pour qu'il reste visible et compté
  //    dans le résumé « Parti ailleurs ».
  if (s.brochureCallStatus === 'lost') codes.push('manual_lost');

  // Garde-fou niveau : Seconde/Première déclarée → seules les raisons
  // « étoile ou candidature » (+ perdu explicite) sont retenues.
  const isSecondePremiere =
    s.niveauBucket === 'premiere' || s.niveauBucket === 'seconde_avant';
  if (isSecondePremiere) {
    codes = codes.filter((c) => SEC_PREM_ALLOWED.has(c));
  }

  // Si l'utilisateur a masqué le contact, on annule toute priorité.
  const dismissed = !!s.priorityDismissedAt;

  return {
    isPriority: !dismissed && codes.length > 0,
    reasons: codes.map((c) => REASON_LABELS[c]),
    reasonCodes: codes,
  };
}
