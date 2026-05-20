import type { QueryClient } from '@tanstack/react-query';

/**
 * Toutes les query keys React Query qui chargent des contacts (ou des données
 * dérivées d'un contact, comme sa classe). On les invalide d'un bloc à chaque
 * écriture sur `contacts` pour garantir que badges/colonnes/listes restent
 * cohérents partout dans l'admin.
 */
export const CONTACT_QUERY_KEYS = [
  'crm-contacts',
  'contacts',
  'admin-contacts',
  'brochure-leads',
  'crm-brochure-followups-full',
  'crm-dashboard-contacts',
  'priority-leads',
] as const;

export function invalidateAllContactQueries(qc: QueryClient) {
  CONTACT_QUERY_KEYS.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
}
