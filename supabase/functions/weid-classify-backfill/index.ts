// Edge Function "weid-classify-backfill" — classe par thème les conversations
// chatbot déjà enregistrées qui n'ont pas encore de thème.
//
// Déclenchable depuis l'admin (bouton). Réservé aux admins : on valide le JWT de
// l'appelant, puis on vérifie son rôle 'admin' dans user_roles (via service_role).
// La classification utilise Haiku (le moins cher), même liste que weid-chat.
//
// Traite un lot borné par appel (BATCH) et renvoie le nombre restant, pour pouvoir
// relancer si besoin sans risque de timeout.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const BATCH = 100;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

const THEMES = [
  "Bourses & tarifs",
  "Admission & concours",
  "Hébergement",
  "Reconnaissance / CPGE",
  "Formations",
  "Vie étudiante",
  "Autre",
];
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
function matchTheme(out: string): string {
  const o = norm(out);
  return (
    THEMES.find((t) => norm(t) === o) ??
    THEMES.find((t) => o.includes(norm(t)) || norm(t).includes(o)) ??
    "Autre"
  );
}
async function classifyTheme(apiKey: string, question: string): Promise<string> {
  const system =
    "Tu es un classifieur pour le site d'une prépa (WeiD Education). " +
    "Classe la question du visiteur dans EXACTEMENT une de ces catégories :\n" +
    THEMES.map((t) => `- ${t}`).join("\n") +
    "\nRéponds UNIQUEMENT par le libellé exact de la catégorie, sans ponctuation ni phrase.";
  try {
    const res = await fetch(ANTHROPIC_URL, {
      method: "POST",
      headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: "claude-haiku-4-5",
        max_tokens: 24,
        system,
        messages: [{ role: "user", content: question }],
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return "Autre";
    const d = await res.json();
    const raw = (d?.content?.find((b: { type: string }) => b.type === "text")?.text ?? "").trim();
    return matchTheme(raw);
  } catch {
    return "Autre";
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!url || !serviceKey || !apiKey) return json({ error: "Configuration serveur incomplète." }, 500);

  const service = createClient(url, serviceKey, { auth: { persistSession: false } });

  // ── Contrôle admin : valide le JWT de l'appelant, puis vérifie user_roles ──
  const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
  if (!token) return json({ error: "Non authentifié." }, 401);
  const { data: userData, error: uErr } = await service.auth.getUser(token);
  if (uErr || !userData?.user) return json({ error: "Session invalide." }, 401);
  const { data: role } = await service
    .from("user_roles")
    .select("role")
    .eq("user_id", userData.user.id)
    .eq("role", "admin")
    .maybeSingle();
  if (!role) return json({ error: "Réservé aux administrateurs." }, 403);

  // ── Lot de conversations sans thème ────────────────────────────────────────
  const { data: rows, error: selErr } = await service
    .from("chatbot_conversations")
    .select("id, question")
    .is("theme", null)
    .order("created_at", { ascending: true })
    .limit(BATCH);
  if (selErr) return json({ error: `Lecture: ${selErr.message}` }, 500);

  let classified = 0;
  for (const r of rows ?? []) {
    const theme = await classifyTheme(apiKey, r.question ?? "");
    const { error: upErr } = await service
      .from("chatbot_conversations")
      .update({ theme })
      .eq("id", r.id);
    if (!upErr) classified++;
  }

  // Combien reste-t-il à classer après ce lot ?
  const { count: remaining } = await service
    .from("chatbot_conversations")
    .select("id", { count: "exact", head: true })
    .is("theme", null);

  return json({ classified, remaining: remaining ?? 0 });
});
