// Authentification + RBAC côté serveur pour la régie marketing.
// Défense côté serveur : on ne fait JAMAIS confiance au seul contrôle d'accès du front.
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

export type MarketingRole = "none" | "member" | "admin";

/** Client service_role : bypasse la RLS. À n'utiliser QUE côté Edge Function. */
export function serviceClient(): SupabaseClient {
  return createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface Caller {
  userId: string | null;
  role: MarketingRole;
}

/** Identifie l'appelant via son JWT et calcule son rôle marketing depuis public.user_roles. */
export async function getCaller(req: Request, svc = serviceClient()): Promise<Caller> {
  const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "").trim();
  if (!token) return { userId: null, role: "none" };

  const { data, error } = await svc.auth.getUser(token);
  if (error || !data.user) return { userId: null, role: "none" };

  const { data: roles } = await svc.from("user_roles").select("role").eq("user_id", data.user.id);
  const set = new Set((roles ?? []).map((r: { role: string }) => r.role));

  let role: MarketingRole = "none";
  if (set.has("marketing_admin") || set.has("admin")) role = "admin";
  else if (set.has("marketing_member")) role = "member";

  return { userId: data.user.id, role };
}

export const isMember = (c: Caller) => c.role === "member" || c.role === "admin";
export const isAdmin = (c: Caller) => c.role === "admin";
