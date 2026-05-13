import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface UseProfessorCheckResult {
  isProfessor: boolean;
  professorId: string | null;
  loading: boolean;
  error: Error | null;
}

export const useProfessorCheck = (): UseProfessorCheckResult => {
  const { user, loading: authLoading } = useAuth();

  const { data: isProfessor, isLoading: isProfLoading, error: profError } = useQuery({
    queryKey: ['professor-check', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('is_professor');
      if (error) throw new Error(error.message);
      return data === true;
    },
    enabled: !!user && !authLoading,
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 5000),
    refetchOnWindowFocus: true,
    staleTime: 2 * 60 * 1000,
  });

  const { data: professorId, isLoading: idLoading } = useQuery({
    queryKey: ['professor-id', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_my_professor_id');
      if (error) throw new Error(error.message);
      return data as string | null;
    },
    enabled: !!user && !authLoading && isProfessor === true,
    staleTime: 5 * 60 * 1000,
  });

  return {
    isProfessor: isProfessor ?? false,
    professorId: professorId ?? null,
    loading: authLoading || (!!user && (isProfLoading || (isProfessor === true && idLoading))),
    error: profError as Error | null,
  };
};
