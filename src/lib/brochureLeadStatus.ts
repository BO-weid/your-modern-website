import { startOfDay } from 'date-fns';

/**
 * Statut dérivé d'un lead brochure (calculé dynamiquement, jamais stocké).
 * Cascade prioritaire :
 *   candidate > lost > follow_up > qualified > to_follow > no_answer > pending(today) > raw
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

  const fc = lead.followUp?.first_call_status;
  const sc = lead.followUp?.second_call_status;
  const noResp = new Set(['no_response', 'no_answer', 'voicemail']);
  const hasSuccess = fc === 'done' || sc === 'done';
  if (!hasSuccess) {
    if (sc && noResp.has(sc)) return 'no_answer';
    if (fc === 'voicemail') return 'no_answer';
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
