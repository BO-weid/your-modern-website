/**
 * Statut dérivé d'un contact, calculé en temps réel à partir des signaux
 * (candidatures, brochures, JPO, appels…) plutôt que du seul champ `status`
 * souvent figé à "new".
 *
 * Cascade (priorité décroissante) :
 *   converted > lost > qualified > contacted > to_contact > new
 *
 * - converted  : candidature soumise OU statut manuel `converted`
 * - lost       : statut manuel `lost` OU appel brochure marqué lost
 * - qualified  : brochure hot/warm, inscription JPO, OU statut manuel `qualified`
 * - contacted  : au moins un signal d'interaction sortante (appel brochure
 *                enregistré, follow_up actif, statut manuel `contacted`)
 * - to_contact : créé il y a > 7 jours, aucun signal, aucun appel
 * - new        : créé il y a < 7 jours, aucun signal
 */

import { normalizeStatus, type ContactStatus } from './contactStatus';

export type DerivedContactStatus =
  | 'new'
  | 'to_contact'
  | 'contacted'
  | 'qualified'
  | 'converted'
  | 'lost';

export interface DerivedStatusSignals {
  hasCandidature?: boolean;
  hasJpoRegistration?: boolean;
  hasHotOrWarmBrochure?: boolean;
  hasBrochureCallAttempt?: boolean;
  brochureCallStatus?: string | null; // dernier call_status connu
  lastInteractionAt?: Date | null;
}

const DAYS_BEFORE_TO_CONTACT = 7;

export function getDerivedContactStatus(
  contact: { status?: string | null; created_at?: string | null },
  signals: DerivedStatusSignals,
): DerivedContactStatus {
  const manual = normalizeStatus(contact.status);

  // 1. Converted (candidat soumis ou status manuel)
  if (signals.hasCandidature || manual === 'converted') return 'converted';

  // 2. Lost
  if (manual === 'lost' || signals.brochureCallStatus === 'lost') return 'lost';

  // 3. Qualified
  if (
    manual === 'qualified' ||
    signals.hasHotOrWarmBrochure ||
    signals.hasJpoRegistration
  ) {
    return 'qualified';
  }

  // 4. Contacted (au moins un signal de contact sortant)
  if (
    manual === 'contacted' ||
    signals.hasBrochureCallAttempt ||
    signals.brochureCallStatus === 'follow_up' ||
    signals.brochureCallStatus === 'called'
  ) {
    return 'contacted';
  }

  // 5. New vs À contacter selon ancienneté
  const created = contact.created_at ? new Date(contact.created_at) : null;
  if (created) {
    const days = (Date.now() - created.getTime()) / 86_400_000;
    if (days > DAYS_BEFORE_TO_CONTACT) return 'to_contact';
  }
  return 'new';
}

export interface DerivedStatusConfig {
  id: DerivedContactStatus;
  label: string;
  description: string;
  color: string;
  badgeClass: string;
  /** Statut DB à écrire si l'utilisateur drague une carte dans cette colonne. */
  dbStatus: ContactStatus;
}

export const DERIVED_STATUS_CONFIG: DerivedStatusConfig[] = [
  {
    id: 'new',
    label: 'Nouveau',
    description: 'Créé il y a moins de 7 jours, aucune action',
    color: 'bg-green-500',
    badgeClass: 'bg-green-500/10 text-green-400',
    dbStatus: 'new',
  },
  {
    id: 'to_contact',
    label: 'À contacter',
    description: 'Lead dormant > 7 jours, aucun appel',
    color: 'bg-amber-500',
    badgeClass: 'bg-amber-500/10 text-amber-400',
    dbStatus: 'new',
  },
  {
    id: 'contacted',
    label: 'Contacté',
    description: 'Au moins un appel ou relance enregistré',
    color: 'bg-blue-500',
    badgeClass: 'bg-blue-500/10 text-blue-400',
    dbStatus: 'contacted',
  },
  {
    id: 'qualified',
    label: 'Qualifié',
    description: 'Brochure chaud/tiède, JPO confirmée…',
    color: 'bg-yellow-500',
    badgeClass: 'bg-yellow-500/10 text-yellow-400',
    dbStatus: 'qualified',
  },
  {
    id: 'converted',
    label: 'Inscrit',
    description: 'Candidature soumise ou inscription',
    color: 'bg-emerald-500',
    badgeClass: 'bg-emerald-500/10 text-emerald-400',
    dbStatus: 'converted',
  },
  {
    id: 'lost',
    label: 'Perdu',
    description: 'Manuellement marqué perdu',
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
