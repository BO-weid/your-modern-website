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
 */

export interface PrioritySignals {
  isManualPriority: boolean;
  hasPastJpo: boolean;
  hasFutureJpo: boolean;
  hasCandidature: boolean;
  isLost: boolean;
  brochureQualification?: string | null; // 'hot' | 'warm' | 'cold' | null
  brochureManualToFollow?: boolean;
  brochureCallStatus?: string | null; // pour détecter 'follow_up' dérivé
}

export interface PriorityResult {
  isPriority: boolean;
  reasons: string[];
}

export function computeContactPriority(s: PrioritySignals): PriorityResult {
  const reasons: string[] = [];

  if (s.isManualPriority) reasons.push('Marqué ⭐ manuellement');

  // 1. JPO passée sans suite
  if (s.hasPastJpo && !s.hasCandidature && !s.isLost && !s.hasFutureJpo) {
    reasons.push('JPO passée sans suite');
  }

  // 2. Qualifié chaud sans JPO future
  if (
    s.brochureQualification === 'hot' &&
    !s.hasFutureJpo &&
    !s.hasCandidature &&
    !s.isLost
  ) {
    reasons.push('Qualifié chaud sans JPO à venir');
  }

  // 3. Brochure « à suivre »
  if (s.brochureManualToFollow) reasons.push('Brochure « à suivre »');

  return { isPriority: reasons.length > 0, reasons };
}
