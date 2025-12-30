/**
 * Single source of truth for contact statuses.
 * These values match the CHECK constraint on contacts.status in the database.
 */

export const CONTACT_STATUSES = ['new', 'contacted', 'qualified', 'converted', 'lost'] as const;

export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export interface StatusConfig {
  id: ContactStatus;
  label: string;
  color: string;
  badgeClass: string;
}

export const STATUS_CONFIG: StatusConfig[] = [
  { id: 'new', label: 'Nouveau', color: 'bg-green-500', badgeClass: 'bg-green-500/10 text-green-400' },
  { id: 'contacted', label: 'Contacté', color: 'bg-blue-500', badgeClass: 'bg-blue-500/10 text-blue-400' },
  { id: 'qualified', label: 'Qualifié', color: 'bg-yellow-500', badgeClass: 'bg-yellow-500/10 text-yellow-400' },
  { id: 'converted', label: 'Inscrit', color: 'bg-emerald-500', badgeClass: 'bg-emerald-500/10 text-emerald-400' },
  { id: 'lost', label: 'Perdu', color: 'bg-gray-500', badgeClass: 'bg-gray-500/10 text-gray-400' },
];

/**
 * Map legacy status values to DB-compliant statuses.
 */
export const LEGACY_STATUS_MAP: Record<string, ContactStatus> = {
  // Legacy français → DB
  nouveau: 'new',
  new: 'new',
  a_contacter: 'contacted',
  contacte: 'contacted',
  contacted: 'contacted',
  tiede: 'qualified',
  chaud: 'qualified',
  qualified: 'qualified',
  froid: 'lost',
  candidature: 'qualified',
  candidature_partielle: 'qualified',
  prevoir_cours: 'contacted',
  assister_cours: 'qualified',
  reunion_info: 'qualified',
  inscription: 'converted',
  inscrit: 'converted',
  converted: 'converted',
  liste_attente: 'qualified',
  refus: 'lost',
  poubelle: 'lost',
  lost: 'lost',
};

/**
 * Normalize any legacy status to a valid DB status.
 */
export function normalizeStatus(status: string | null | undefined): ContactStatus {
  if (!status) return 'new';
  return LEGACY_STATUS_MAP[status] ?? 'new';
}

/**
 * Get config for a status (handles legacy statuses).
 */
export function getStatusConfig(status: string | null | undefined): StatusConfig {
  const normalized = normalizeStatus(status);
  return STATUS_CONFIG.find((s) => s.id === normalized) ?? STATUS_CONFIG[0];
}

/**
 * Check if a status is valid for DB insert/update.
 */
export function isValidStatus(status: string): status is ContactStatus {
  return CONTACT_STATUSES.includes(status as ContactStatus);
}
