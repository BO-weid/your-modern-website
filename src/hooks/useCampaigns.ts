import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

export type Campaign = Database['public']['Tables']['email_campaigns']['Row'];
export type CampaignInsert = Database['public']['Tables']['email_campaigns']['Insert'];
export type CampaignUpdate = Database['public']['Tables']['email_campaigns']['Update'];

const FROM_OPTIONS = [
  { name: 'WeiD School Talents', email: 'contact@weid.education' },
  { name: 'WeiD Admissions', email: 'admissions@weid.education' },
  { name: 'WeiD', email: 'noreply@weid.education' },
];

export const FROM_EMAIL_OPTIONS = FROM_OPTIONS;

export const useCampaigns = () =>
  useQuery({
    queryKey: ['admin-campaigns'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_campaigns')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Campaign[];
    },
  });

export const useCampaign = (id?: string) =>
  useQuery({
    queryKey: ['admin-campaign', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_campaigns')
        .select('*')
        .eq('id', id!)
        .maybeSingle();
      if (error) throw error;
      return data as Campaign | null;
    },
  });

export const useUpsertCampaign = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: (CampaignInsert | CampaignUpdate) & { id?: string }) => {
      if (payload.id) {
        const { data, error } = await supabase
          .from('email_campaigns')
          .update(payload as CampaignUpdate)
          .eq('id', payload.id)
          .select()
          .single();
        if (error) throw error;
        return data as Campaign;
      }
      const { data, error } = await supabase
        .from('email_campaigns')
        .insert(payload as CampaignInsert)
        .select()
        .single();
      if (error) throw error;
      return data as Campaign;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['admin-campaigns'] });
      if (data?.id) qc.invalidateQueries({ queryKey: ['admin-campaign', data.id] });
    },
  });
};

export const useDeleteCampaign = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      // Supprimer d'abord les recipients pour éviter les FK errors
      const { error: rErr } = await supabase
        .from('email_campaign_recipients')
        .delete()
        .eq('campaign_id', id);
      if (rErr) throw rErr;
      // Puis supprimer la campagne
      const { error } = await supabase.from('email_campaigns').delete().eq('id', id);
      if (error) throw error;
      return id;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-campaigns'] }),
  });
};

export const useDuplicateCampaign = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (source: Campaign): Promise<Campaign> => {
      const payload: CampaignInsert = {
        name: `Copie de ${source.name}`,
        subject: source.subject,
        body_text: source.body_text ?? '',
        from_name: source.from_name,
        from_email: source.from_email,
        reply_to: source.reply_to,
        segment_filters: source.segment_filters ?? {},
        manual_recipient_ids: source.manual_recipient_ids ?? null,
        status: 'draft',
        // compteurs et timestamps réinitialisés (defaults DB)
        recipient_count: 0,
        delivered_count: 0,
        opened_count: 0,
        clicked_count: 0,
        bounce_count: 0,
        complained_count: 0,
        unsubscribe_count: 0,
        sent_at: null,
        sending_started_at: null,
        scheduled_at: null,
        test_sent_at: null,
      };
      const { data, error } = await supabase
        .from('email_campaigns')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data as Campaign;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-campaigns'] }),
  });
};
