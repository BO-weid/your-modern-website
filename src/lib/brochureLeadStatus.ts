import { startOfDay } from 'date-fns';

/**
 * Statut dérivé d'un lead brochure (calculé dynamiquement, jamais stocké).
 * Cascade prioritaire :
 *   candidate > lost > follow_up > qualified > to_follow > event > no_answer > pending(today) > raw
 *
 * Doit rester aligné avec `getDerivedStatus` dans BrochureLeadsTable.tsx
 * et avec les KPIs du CRMDashboard.
 */

export interface BrochureFollowUpLike {
  call_status?: string | null;
  qualification?: string | null;
  first_call_status?: string | null;
  second_call_status?: string | null;
  manual_to_follow?: boolean | null;
  call_date?: string | null;
}

export interface BrochureLeadLike {
  created_at?: string | null;
  isCandidate: boolean;
  isToFollow: boolean;
  /**
   * Inscrit à un événement (JPO/réunion) À VENIR. Quand vrai, le lead bascule
   * en statut « événement » et n'est plus compté « à rappeler » — aligné avec
   * le CRM général (cf. upcomingEventContactIds dans AdminCRM).
   */
  isEvent?: boolean;
  /** dernier appel réel (1er ou 2e tentative enregistrée) */
  lastCallDate?: string | null;
  followUp?: BrochureFollowUpLike | null;
}

export type DerivedBrochureStatus =
  | 'candidate'
  | 'lost'
  | 'follow_up'
  | 'qualified'
  | 'to_follow'
  | 'event'
  | 'no_answer'
  | 'pending'
  | string;

export function getDerivedBrochureStatus(lead: BrochureLeadLike): DerivedBrochureStatus {
  if (lead.isCandidate) return 'candidate';
  const raw = lead.followUp?.call_status || 'pending';
  if (raw === 'lost') return 'lost';
  if (raw === 'follow_up') return 'follow_up';
  if (raw === 'qualified' || lead.followUp?.qualification) return 'qualified';
  if (lead.isToFollow) return 'to_follow';

  // Inscrit à une JPO À VENIR → « événement ». On le sort des statuts de rappel
  // (pending / no_answer) : quelqu'un qui vient à une JPO n'a pas à être rappelé
  // aujourd'hui. Même logique que le CRM général, où `hasFutureJpo` neutralise
  // les raisons de rappel dans computeContactPriority. Ne prime PAS sur les
  // décisions humaines explicites (candidat, perdu, à relancer, qualifié, à suivre).
  if (lead.isEvent) return 'event';

  const fc = lead.followUp?.first_call_status;
  const sc = lead.followUp?.second_call_status;
  const noResp = new Set(['no_response', 'no_answer', 'voicemail']);
  const hasSuccess = fc === 'done' || sc === 'done';
  // « Sans réponse » = DEUX tentatives infructueuses (1er ET 2e appel marqués
  // sans réponse / messagerie, aucun aboutissement) → le lead sort de « à
  // rappeler ». Après une SEULE tentative ratée, il reste « à rappeler » : on
  // lui laisse une 2e chance avant de le parquer en « sans réponse ».
  if (!hasSuccess && fc && sc && noResp.has(fc) && noResp.has(sc)) {
    return 'no_answer';
  }

  const todayStart = startOfDay(new Date());
  const last = lead.lastCallDate ? new Date(lead.lastCallDate) : null;
  const requested = lead.created_at ? new Date(lead.created_at) : null;
  const hasBeenCalled = !!last;
  const requestedBeforeToday = requested ? requested < todayStart : false;
  const lastBeforeToday = last ? last < todayStart : true;
  const isToCallToday =
    raw === 'pending' &&
    (hasBeenCalled || requestedBeforeToday) &&
    lastBeforeToday;
  if (isToCallToday) return 'pending';
  return raw;
}

/** Détermine `lastCallDate` réel (uniquement si une vraie tentative a été enregistrée). */
export function computeLastCallDate(followUp?: BrochureFollowUpLike | null): string | undefined {
  if (!followUp) return undefined;
  const hasActualCallAttempt = !!followUp.first_call_status || !!followUp.second_call_status;
  return hasActualCallAttempt ? (followUp.call_date || undefined) : undefined;
}
