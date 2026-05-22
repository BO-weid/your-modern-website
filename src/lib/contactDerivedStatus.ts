/**
 * Statut dérivé d'un contact pour l'onglet CRM "Tous".
 *
 * Cascade (priorité décroissante) :
 *   lost > converted (Candidat) > jpo > qualified > brochure > new
 *
 * - converted : une candidature soumise OU statut manuel `converted`
 * - lost      : statut manuel `lost` OU brochure call_status = `lost`
 * - jpo       : inscription JPO (passée ou future)
 * - qualified : qualification manuelle (statut manuel `qualified`,
 *               brochure qualification hot/warm, ou call_status qualifié)
 * - brochure  : signal brochure présent (interaction OU follow-up)
 *               y compris « pas de réponse / messagerie » et tout statut
 *               d'appel intermédiaire non encore qualifié
 * - new       : aucun signal
 */

import { normalizeStatus, type ContactStatus } from './contactStatus';

export type DerivedContactStatus =
  | 'new'
  | 'brochure'
  | 'qualified'
  | 'jpo'
  | 'converted'
  | 'lost';

export interface DerivedStatusSignals {
  hasCandidature?: boolean;
  hasJpoRegistration?: boolean;
  hasHotOrWarmBrochure?: boolean;
  hasBrochureSignal?: boolean; // interaction brochure ou follow-up
  brochureCallStatus?: string | null;
  lastInteractionAt?: Date | null;
}

const QUALIFIED_CALL_STATUSES = new Set(['qualified', 'follow_up']);

export function getDerivedContactStatus(
  contact: { status?: string | null; created_at?: string | null },
  signals: DerivedStatusSignals,
): DerivedContactStatus {
  const manual = normalizeStatus(contact.status);

  // 1. Perdu — priorité absolue
  if (manual === 'lost' || signals.brochureCallStatus === 'lost') return 'lost';

  // 2. Candidat
  if (signals.hasCandidature || manual === 'converted') return 'converted';

  // 3. JPO
  if (signals.hasJpoRegistration) return 'jpo';

  // 4. Qualifié — seulement qualification manuelle/explicite
  if (
    manual === 'qualified' ||
    signals.hasHotOrWarmBrochure ||
    (signals.brochureCallStatus && QUALIFIED_CALL_STATUSES.has(signals.brochureCallStatus))
  ) {
    return 'qualified';
  }

  // 5. Brochure — inclut "pas de réponse", "messagerie", "appelé"…
  if (signals.hasBrochureSignal) return 'brochure';

  // 6. Nouveau
  return 'new';
}

export interface DerivedStatusConfig {
  id: DerivedContactStatus;
  label: string;
  description: string;
  color: string;
  badgeClass: string;
  /** Statut DB écrit si l'utilisateur drague la carte dans cette colonne. */
  dbStatus: ContactStatus;
  /** Colonne purement dérivée : drop interdit dans le kanban. */
  derivedOnly?: boolean;
}

export const DERIVED_STATUS_CONFIG: DerivedStatusConfig[] = [
  {
    id: 'new',
    label: 'Nouveau',
    description: 'Aucun signal, aucune interaction',
    color: 'bg-green-500',
    badgeClass: 'bg-green-500/10 text-green-400',
    dbStatus: 'new',
  },
  {
    id: 'brochure',
    label: 'Brochure',
    description: 'A demandé une brochure, en cours de contact',
    color: 'bg-blue-500',
    badgeClass: 'bg-blue-500/10 text-blue-400',
    dbStatus: 'new',
    derivedOnly: true,
  },
  {
    id: 'qualified',
    label: 'Qualifié',
    description: 'Qualifié manuellement (à rappeler, qualifié, à relancer…)',
    color: 'bg-yellow-500',
    badgeClass: 'bg-yellow-500/10 text-yellow-400',
    dbStatus: 'qualified',
  },
  {
    id: 'jpo',
    label: 'JPO',
    description: 'Inscrit à une JPO',
    color: 'bg-cyan-500',
    badgeClass: 'bg-cyan-500/10 text-cyan-400',
    dbStatus: 'qualified',
    derivedOnly: true,
  },
  {
    id: 'converted',
    label: 'Candidat',
    description: 'Candidature soumise',
    color: 'bg-emerald-500',
    badgeClass: 'bg-emerald-500/10 text-emerald-400',
    dbStatus: 'converted',
  },
  {
    id: 'lost',
    label: 'Perdu',
    description: 'Marqué perdu',
    color: 'bg-gray-500',
    badgeClass: 'bg-gray-500/10 text-gray-400',
    dbStatus: 'lost',
  },
];

export const DERIVED_STATUS_MAP: Record<DerivedContactStatus, DerivedStatusConfig> =
  DERIVED_STATUS_CONFIG.reduce((acc, c) => {
    acc[c.id] = c;
    return acc;
  }, {} as Record<DerivedContactStatus, DerivedStatusConfig>);
