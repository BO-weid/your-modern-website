import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface SegmentFilters {
  source_in?: string[];
  nature_lead_in?: string[];
  artiste_ou_sportif_in?: string[];
  classe_in?: string[];
  created_from?: string; // ISO timestamp
  created_to?: string;   // ISO timestamp (exclusive)
  opened_campaign_id?: string; // UUID d'une campagne déjà envoyée
  opened_min_count?: number;   // nombre minimum d'ouvertures (défaut 1)
  excluded_emails?: string[];  // emails à exclure manuellement du segment
}

export interface SegmentSummary {
  unique_recipients: number;
  total_talents_matching: number;
  duplicates_merged: number;
  non_targetable_talents: number;
  excluded_internal_team: number;
  excluded_unsubscribed: number;
  excluded_recent: number;
  excluded_manual?: number;
  first_contact: any | null;
}

export interface SegmentSampleRow {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  source: string | null;
  classe: string | null;
  discipline: string | null;
  niveau_etudes: string | null;
  talent_source: string | null;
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

export const useCampaignSegmentSample = (
  filters: SegmentFilters,
  excludeRecentDays: number,
  enabled: boolean,
  limit = 10,
) =>
  useQuery({
    queryKey: ['campaign-segment-sample', filters, excludeRecentDays, limit, enabled],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_campaign_segment_sample', {
        p_filters: filters as any,
        p_exclude_recent_days: excludeRecentDays,
        p_limit: limit,
      });
      if (error) throw error;
      return (data as unknown as SegmentSampleRow[]) ?? [];
    },
  });
