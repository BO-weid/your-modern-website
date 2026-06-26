// Lecture du token Meta. Priorité au Supabase Vault (recommandé par le brief),
// avec repli sur un secret d'Edge Function si jamais le Vault n'est pas configuré.
import { serviceClient } from "./auth.ts";

export async function getMetaAccessToken(): Promise<string | null> {
  const svc = serviceClient();
  try {
    const { data, error } = await svc
      .schema("marketing")
      .rpc("get_secret", { p_name: "META_ACCESS_TOKEN" });
    if (!error && data) return data as unknown as string;
    if (error) console.error("[vault] get_secret error:", error.message);
  } catch (e) {
    console.error("[vault] get_secret threw:", (e as Error).message);
  }
  // Repli optionnel (non recommandé en prod) :
  return Deno.env.get("META_ACCESS_TOKEN") ?? null;
}

export const META_API_VERSION = Deno.env.get("META_API_VERSION") ?? "v23.0";
export const META_DRY_RUN = (Deno.env.get("META_DRY_RUN") ?? "true").toLowerCase() !== "false";
