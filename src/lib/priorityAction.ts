/**
 * Action prioritaire calculée pour chaque lead de l'onglet "À prioriser".
 * Cascade :
 *   event_registered > to_watch > follow_up > no_answer > call_today
 *
 * - event_registered : inscrit JPO / réunion / webinaire à venir
 * - to_watch         : marqué prioritaire manuel ⭐ OU brochure hot/warm sans appel
 * - follow_up        : call_status = follow_up, OU next_follow_up_date passée
 * - no_answer        : 1 ou 2 tentatives sans réponse (NRP / voicemail)
 * - call_today       : aucun appel enregistré, créé avant aujourd'hui → à appeler
 */

import { startOfDay } from 'date-fns';

export type PriorityAction =
  | 'call_today'
  | 'no_answer'
  | 'follow_up'
  | 'to_watch'
  | 'event_registered'
  | 'candidate';

export interface PriorityFollowUp {
  call_status?: string | null;
  qualification?: string | null;
  first_call_status?: string | null;
  second_call_status?: string | null;
  next_follow_up_date?: string | null;
  call_date?: string | null;
}

export interface PriorityActionInput {
  created_at?: string | null;
  is_priority?: boolean | null;
  hasUpcomingEvent: boolean;
  hasHotOrWarmBrochure: boolean;
  /** Candidat = candidature soumise. Sort de la logique CRM → jamais marqué « Événement ». */
  hasCandidature?: boolean;
  followUp?: PriorityFollowUp | null;
}

const NO_RESP = new Set(['no_response', 'no_answer', 'voicemail']);

export function getPriorityAction(input: PriorityActionInput): PriorityAction {
  // 0. Candidat (statut + action) — gagne sur tout
  if (input.hasCandidature) return 'candidate';

  // 1. Inscrit événement à venir → suivi léger « Événement »
  if (input.hasUpcomingEvent) return 'event_registered';


  const fu = input.followUp;
  const raw = fu?.call_status || 'pending';

  // 2. À relancer (follow_up explicite ou date dépassée)
  if (raw === 'follow_up') return 'follow_up';
  if (fu?.next_follow_up_date) {
    const due = new Date(fu.next_follow_up_date);
    if (due <= new Date()) return 'follow_up';
  }

  // 3. Sans réponse (tentatives sans succès)
  const fc = fu?.first_call_status;
  const sc = fu?.second_call_status;
  const hasSuccess = fc === 'done' || sc === 'done';
  if (!hasSuccess) {
    if (sc && NO_RESP.has(sc)) return 'no_answer';
    if (fc === 'voicemail' || (fc && NO_RESP.has(fc))) return 'no_answer';
  }

  // 4. À suivre (prioritaire manuel ou brochure chaud/tiède sans appel encore)
  if (input.is_priority || input.hasHotOrWarmBrochure) {
    // Si déjà appelé avec succès, c'est qualifié → on continue à le suivre, pas urgence
    return 'to_watch';
  }

  // 5. À rappeler aujourd'hui (créé avant aujourd'hui, aucun call)
  const todayStart = startOfDay(new Date());
  const requested = input.created_at ? new Date(input.created_at) : null;
  const requestedBeforeToday = requested ? requested < todayStart : true;
  if (requestedBeforeToday) return 'call_today';

  return 'to_watch';
}

export interface PriorityActionConfig {
  id: PriorityAction;
  label: string;
  short: string;
  description: string;
  color: string;
}

export const PRIORITY_ACTION_CONFIG: PriorityActionConfig[] = [
  {
    id: 'call_today',
    label: 'À rappeler aujourd\u2019hui',
    short: 'À rappeler',
    description: 'Aucun appel, créé avant aujourd\u2019hui',
    color: 'bg-amber-500',
  },
  {
    id: 'no_answer',
    label: 'Sans réponse',
    short: 'NRP',
    description: 'Tentatives sans succès',
    color: 'bg-orange-500',
  },
  {
    id: 'follow_up',
    label: 'À relancer',
    short: 'À relancer',
    description: 'Relance programmée ou échue',
    color: 'bg-fuchsia-500',
  },
  {
    id: 'to_watch',
    label: 'À suivre',
    short: 'À suivre',
    description: 'Prioritaire ⭐ ou brochure chaud/tiède',
    color: 'bg-cyan-500',
  },
  {
    id: 'event_registered',
    label: 'Événement',
    short: 'Événement',
    description: 'JPO / réunion à venir',
    color: 'bg-emerald-500',
  },
  {
    id: 'candidate',
    label: 'Candidat',
    short: 'Candidat',
    description: 'Candidature soumise',
    color: 'bg-emerald-500',
  },
];
