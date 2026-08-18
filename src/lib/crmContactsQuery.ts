import { supabase } from '@/integrations/supabase/client';

/**
 * Fetch UNIQUE des contacts prépa, partagé entre AdminCRM et CRMDashboard.
 *
 * Avant : les deux composants chargeaient chacun la table complète (~3 Mo)
 * sous deux clés de cache différentes → 6 Mo par ouverture du CRM. Avec une
 * clé et une fonction communes, React Query dédoublonne : UNE seule requête,
 * partagée par les deux.
 */
export const CRM_CONTACTS_KEY = ['crm-contacts'] as const;

export async function fetchCrmContacts(): Promise<any[]> {
  const all: any[] = [];
  const pageSize = 1000;
  let from = 0;
  while (true) {
    const { data, error } = await supabase
      .from('contacts_prepa' as any)
      .select('*')
      .order('created_at', { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    const rows = (data ?? []) as any[];
    if (rows.length === 0) break;
    all.push(...rows);
    if (rows.length < pageSize) break;
    from += pageSize;
  }
  return all;
}
