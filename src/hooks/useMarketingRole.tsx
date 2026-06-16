import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { marketingRpc } from "@/integrations/regie/client";

export type MarketingRole = "none" | "member" | "admin";

interface UseMarketingRoleResult {
  role: MarketingRole;
  isMember: boolean;
  isAdmin: boolean;
  loading: boolean;
}

/** Rôle marketing de l'utilisateur, via les fonctions RPC marketing.is_marketing_* (RLS). */
export const useMarketingRole = (): UseMarketingRoleResult => {
  const { user, loading: authLoading } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["marketing-role", user?.id],
    queryFn: async (): Promise<MarketingRole> => {
      const [{ data: isAdmin }, { data: isMember }] = await Promise.all([
        marketingRpc("is_marketing_admin"),
        marketingRpc("is_marketing_member"),
      ]);
      if (isAdmin === true) return "admin";
      if (isMember === true) return "member";
      return "none";
    },
    enabled: !!user && !authLoading,
    staleTime: 2 * 60 * 1000,
  });

  const role = data ?? "none";
  return {
    role,
    isMember: role === "member" || role === "admin",
    isAdmin: role === "admin",
    loading: authLoading || (!!user && isLoading),
  };
};
