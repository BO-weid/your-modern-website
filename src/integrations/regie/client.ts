// Accès au schéma `marketing` via le client Supabase existant.
// Le schéma `marketing` est exposé dans l'API (Réglages Supabase → Exposed schemas).
// La RLS gouverne l'accès réel ; ici on type juste les retours à la main.
// Le type Database généré ne contient pas `marketing`, d'où les casts `any` ciblés.
import { supabase } from "@/integrations/supabase/client";

/* eslint-disable @typescript-eslint/no-explicit-any */
export const marketingTable = (table: string) => (supabase as any).schema("marketing").from(table);

export const marketingRpc = (fn: string, args?: Record<string, unknown>) =>
  (supabase as any).schema("marketing").rpc(fn, args);
/* eslint-enable @typescript-eslint/no-explicit-any */
