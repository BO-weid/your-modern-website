import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';

export type Stage = Tables<'stages'>;
export type StageProfessor = Tables<'stage_professors'>;

export const useStages = () => {
  return useQuery({
    queryKey: ['stages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stages')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });
};

export const useStageBySlug = (slug: string) => {
  return useQuery({
    queryKey: ['stage', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stages')
        .select('*')
        .eq('slug', slug)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });
};

export const useStageProfessors = (stageId: string) => {
  return useQuery({
    queryKey: ['stage-professors', stageId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stage_professors')
        .select('*')
        .eq('stage_id', stageId)
        .order('sort_order', { ascending: true });
      
      if (error) throw error;
      return data;
    },
    enabled: !!stageId,
  });
};

export const useCreateStage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (stage: Omit<Tables<'stages'>, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('stages')
        .insert(stage)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stages'] });
    },
  });
};

export const useUpdateStage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Tables<'stages'>> & { id: string }) => {
      const { data, error } = await supabase
        .from('stages')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stages'] });
    },
  });
};

export const useDeleteStage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('stages')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stages'] });
    },
  });
};

// Professor mutations
export const useCreateStageProfessor = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (professor: Omit<Tables<'stage_professors'>, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('stage_professors')
        .insert(professor)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['stage-professors', variables.stage_id] });
    },
  });
};

export const useUpdateStageProfessor = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Tables<'stage_professors'>> & { id: string }) => {
      const { data, error } = await supabase
        .from('stage_professors')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stage-professors'] });
    },
  });
};

export const useDeleteStageProfessor = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('stage_professors')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stage-professors'] });
    },
  });
};

// Stage Enrollments
export type StageEnrollment = Tables<'stage_enrollments'>;
export type StageEnrollmentWithContact = StageEnrollment & {
  contact: Tables<'contacts'>;
  stage: Tables<'stages'>;
};

export const useStageEnrollments = (stageId: string) => {
  return useQuery({
    queryKey: ['stage-enrollments', stageId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stage_enrollments')
        .select(`
          *,
          contact:contacts(*),
          stage:stages(*)
        `)
        .eq('stage_id', stageId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as StageEnrollmentWithContact[];
    },
    enabled: !!stageId,
  });
};

export const useAllStageEnrollments = () => {
  return useQuery({
    queryKey: ['all-stage-enrollments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stage_enrollments')
        .select(`
          *,
          contact:contacts(*),
          stage:stages(*)
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as StageEnrollmentWithContact[];
    },
  });
};
