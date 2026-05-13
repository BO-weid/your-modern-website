import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface SegmentFilters {
  source_in?: string[];
  nature_lead_in?: string[];
  artiste_ou_sportif_in?: string[];
  classe_in?: string[];
}

export interface SegmentSummary {
  unique_recipients: number;
  total_talents_matching: number;
  duplicates_merged: number;
  non_targetable_talents: number;
  excluded_internal_team: number;
  excluded_unsubscribed: number;
  excluded_recent: number;
  first_contact: any | null;
}

export const useCampaignSegment = (
  filters: SegmentFilters,
  excludeRecentDays: number,
  manualRecipientIds: string[] | null,
  enabled = true,
) =>
  useQuery({
    queryKey: ['campaign-segment', filters, excludeRecentDays, manualRecipientIds],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('compute_campaign_segment', {
        p_filters: filters as any,
        p_exclude_recent_days: excludeRecentDays,
        p_manual_recipient_ids: manualRecipientIds,
      });
      if (error) throw error;
      return data as unknown as SegmentSummary;
    },
  });

export const useNonTargetableTalents = (open: boolean) =>
  useQuery({
    queryKey: ['non-targetable-talents'],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crm_talents')
        .select('id, prenom, nom, email, data_quality_issue, created_at')
        .in('data_quality_issue', ['missing_email', 'invalid_email'])
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
