import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type Verdict = 'favorable' | 'reserve' | 'defavorable';

export interface ProfessorReview {
  id: string;
  professor_id: string;
  candidature_id: string;
  verdict: Verdict;
  comment: string | null;
  created_at: string;
  updated_at: string;
  professor?: {
    name: string;
    subject: string | null;
  };
}

/**
 * Récupère tous les avis pour une candidature donnée.
 * Inclut le nom et la matière du professeur.
 */
export const useReviewsByCandidature = (candidatureId: string | undefined) => {
  return useQuery({
    queryKey: ['professor-reviews', candidatureId],
    queryFn: async () => {
      if (!candidatureId) return [];

      const { data, error } = await supabase
        .from('professor_reviews')
        .select(`
          id,
          professor_id,
          candidature_id,
          verdict,
          comment,
          created_at,
          updated_at,
          professor:professors(name, subject)
        `)
        .eq('candidature_id', candidatureId)
        .order('created_at', { ascending: true });

      if (error) throw new Error(error.message);
      return (data ?? []) as unknown as ProfessorReview[];
    },
    enabled: !!candidatureId,
    staleTime: 30 * 1000,
  });
};

/**
 * Récupère l'avis du professeur connecté pour une candidature.
 */
export const useMyReview = (professorId: string | null, candidatureId: string | undefined) => {
  return useQuery({
    queryKey: ['my-review', professorId, candidatureId],
    queryFn: async () => {
      if (!professorId || !candidatureId) return null;

      const { data, error } = await supabase
        .from('professor_reviews')
        .select('*')
        .eq('professor_id', professorId)
        .eq('candidature_id', candidatureId)
        .maybeSingle();

      if (error) throw new Error(error.message);
      return data as ProfessorReview | null;
    },
    enabled: !!professorId && !!candidatureId,
    staleTime: 30 * 1000,
  });
};

/**
 * Crée ou met à jour l'avis du professeur pour une candidature (upsert).
 */
export const useUpsertReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      professorId,
      candidatureId,
      verdict,
      comment,
    }: {
      professorId: string;
      candidatureId: string;
      verdict: Verdict;
      comment: string | null;
    }) => {
      const { data, error } = await supabase
        .from('professor_reviews')
        .upsert(
          {
            professor_id: professorId,
            candidature_id: candidatureId,
            verdict,
            comment,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'professor_id,candidature_id' }
        )
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['professor-reviews', variables.candidatureId] });
      queryClient.invalidateQueries({ queryKey: ['my-review', variables.professorId, variables.candidatureId] });
      queryClient.invalidateQueries({ queryKey: ['professor-candidatures'] });
    },
  });
};
