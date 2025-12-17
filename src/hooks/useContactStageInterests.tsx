import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type InterestLevel = 'froid' | 'tiede' | 'chaud';

export interface ContactStageInterest {
  id: string;
  contact_id: string;
  stage_id: string;
  interest_level: InterestLevel;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactStageInterestWithDetails extends ContactStageInterest {
  stage?: {
    id: string;
    title: string;
    slug: string;
  };
  contact?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
}

// Get all interests for a specific contact
export const useContactStageInterests = (contactId: string) => {
  return useQuery({
    queryKey: ['contact-stage-interests', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contact_stage_interests')
        .select(`
          *,
          stage:stages(id, title, slug)
        `)
        .eq('contact_id', contactId);
      if (error) throw error;
      return data as ContactStageInterestWithDetails[];
    },
    enabled: !!contactId,
  });
};

// Get all contacts interested in a specific stage
export const useStageInterestedContacts = (stageId: string) => {
  return useQuery({
    queryKey: ['stage-interested-contacts', stageId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contact_stage_interests')
        .select(`
          *,
          contact:contacts(id, first_name, last_name, email, phone, classe, status)
        `)
        .eq('stage_id', stageId)
        .order('interest_level', { ascending: false });
      if (error) throw error;
      return data as ContactStageInterestWithDetails[];
    },
    enabled: !!stageId,
  });
};

// Get all stage interests (for CRM overview)
export const useAllStageInterests = () => {
  return useQuery({
    queryKey: ['all-stage-interests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contact_stage_interests')
        .select(`
          *,
          stage:stages(id, title, slug),
          contact:contacts(id, first_name, last_name, email, phone, classe, status)
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as ContactStageInterestWithDetails[];
    },
  });
};

// Add or update interest
export const useUpsertStageInterest = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: {
      contact_id: string;
      stage_id: string;
      interest_level: InterestLevel;
      notes?: string;
    }) => {
      const { error } = await supabase
        .from('contact_stage_interests')
        .upsert({
          contact_id: data.contact_id,
          stage_id: data.stage_id,
          interest_level: data.interest_level,
          notes: data.notes || null,
        }, {
          onConflict: 'contact_id,stage_id',
        });
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['contact-stage-interests', variables.contact_id] });
      queryClient.invalidateQueries({ queryKey: ['stage-interested-contacts', variables.stage_id] });
      queryClient.invalidateQueries({ queryKey: ['all-stage-interests'] });
    },
  });
};

// Delete interest
export const useDeleteStageInterest = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { contact_id: string; stage_id: string }) => {
      const { error } = await supabase
        .from('contact_stage_interests')
        .delete()
        .eq('contact_id', data.contact_id)
        .eq('stage_id', data.stage_id);
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['contact-stage-interests', variables.contact_id] });
      queryClient.invalidateQueries({ queryKey: ['stage-interested-contacts', variables.stage_id] });
      queryClient.invalidateQueries({ queryKey: ['all-stage-interests'] });
    },
  });
};
