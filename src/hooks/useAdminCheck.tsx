import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface UseAdminCheckResult {
  isAdmin: boolean;
  loading: boolean;
  error: Error | null;
}

export const useAdminCheck = (): UseAdminCheckResult => {
  const { user, loading: authLoading } = useAuth();

  const { data: isAdmin, isLoading, error } = useQuery({
    queryKey: ['admin-check', user?.id],
    queryFn: async () => {
      const { data, error: rpcError } = await supabase.rpc('is_admin');

      if (rpcError) {
        console.error('Error checking admin status:', rpcError);
        throw new Error(rpcError.message);
      }

      return data === true;
    },
    enabled: !!user && !authLoading,
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 5000),
    refetchOnWindowFocus: true,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  return {
    isAdmin: isAdmin ?? false,
    loading: authLoading || (!!user && isLoading),
    error: error as Error | null,
  };
};
