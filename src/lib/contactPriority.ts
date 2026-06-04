/**
 * Détermine si un lead doit afficher l'étoile ⭐ prioritaire.
 *
 * Une étoile peut être :
 *  - manuelle (`contact.is_priority`) — toggle utilisateur
 *  - automatique selon des conditions métier
 *
 * Conditions automatiques (au moins UNE) :
 *  1. JPO passée sans suite : inscrit à une JPO `event_date < now`,
 *     ET pas candidat, ET pas perdu.
 *  2. Qualifié & chaud sans JPO future : brochure `qualification = 'hot'`,
 *     ET pas d'inscription JPO à venir, ET pas candidat.
 *  3. Brochure "à suivre" : `manual_to_follow = true` OU statut dérivé
 *     brochure `to_follow` (calculé dans BrochureLeadsTable).
 *  4. Candidature non terminée : `submitted_at IS NULL` OU `status = 'en_cours'`.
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
  | 'hot_no_jpo'
  | 'brochure_follow'
  | 'partial_candidature'
  | 'won_candidature'
  | 'manual_lost';

const REASON_LABELS: Record<PriorityReasonCode, string> = {
  manual: 'Marqué ⭐ manuellement',
  past_jpo: 'JPO passée sans suite',
  hot_no_jpo: 'Qualifié chaud sans JPO à venir',
  brochure_follow: 'Brochure « à suivre »',
  partial_candidature: 'Candidature non terminée',
  won_candidature: 'Candidature gagnée',
  manual_lost: 'Marqué « Parti ailleurs »',
};

export function computeContactPriority(s: PrioritySignals): PriorityResult {
  const codes: PriorityReasonCode[] = [];

  if (s.isManualPriority) codes.push('manual');

  // 1. JPO passée sans suite
  if (s.hasPastJpo && !s.hasCandidature && !s.isLost && !s.hasFutureJpo) {
    codes.push('past_jpo');
  }

  // 2. Qualifié chaud sans JPO future
  if (
    s.brochureQualification === 'hot' &&
    !s.hasFutureJpo &&
    !s.hasCandidature &&
    !s.isLost
  ) {
    codes.push('hot_no_jpo');
  }

  // 3. Brochure « à suivre »
  if (s.brochureManualToFollow) codes.push('brochure_follow');

  // 4. Candidature non terminée (partielle ou status en_cours)
  if (s.hasPartialCandidature && !s.isLost) codes.push('partial_candidature');

  // 4bis. Candidature GAGNÉE (soumise/aboutie, soi ou foyer) : on garde le
  //   contact visible dans la liste Priorité Parcoursup pour qu'il y soit
  //   compté « Gagné ». Sans ça, une candidature complète sortirait de la liste
  //   (elle n'est plus « partielle » et n'a pas d'autre raison de priorité).
  if (s.hasWonCandidature && !s.isLost) codes.push('won_candidature');

  // 5. Marqué manuellement « Perdu » via la croix Parcoursup :
  //    on garde le contact dans la liste pour qu'il reste visible et compté
  //    dans le résumé « Parti ailleurs ».
  if (s.brochureCallStatus === 'lost') codes.push('manual_lost');

  // Si l'utilisateur a masqué le contact, on annule toute priorité.
  const dismissed = !!s.priorityDismissedAt;

  return {
    isPriority: !dismissed && codes.length > 0,
    reasons: codes.map((c) => REASON_LABELS[c]),
    reasonCodes: codes,
  };
}
