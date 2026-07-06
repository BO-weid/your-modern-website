// Edge Function "weid-lead" — capture de lead du chatbot WeiD (formulaire brochure).
//
// Remplace l'ancien endpoint Express POST /api/lead. Insère une ligne dans la
// table `contacts` (mêmes colonnes que l'ancien serveur). Utilise la clé
// service_role (fournie automatiquement aux Edge Functions) pour écrire malgré la RLS.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Corps de requête invalide." }, 400);
  }

  const firstName = typeof body.first_name === "string" ? body.first_name.trim() : "";
  const lastName = typeof body.last_name === "string" ? body.last_name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const leadType = typeof body.lead_type === "string" ? body.lead_type : "";
  const brochureType = typeof body.brochure_type === "string" ? body.brochure_type : "";
  const contextNote = typeof body.context_note === "string" ? body.context_note : "";
  const sessionId = typeof body.session_id === "string" ? body.session_id.slice(0, 80) : null;

  // ── Validation (identique à l'ancien serveur) ─────────────────────────────
  if (!firstName) return json({ error: "Prénom requis" }, 400);
  const hasEmail = !!email && /.+@.+\..+/.test(email);
  const hasPhone = !!phone && phone.length >= 8;
  if (!hasEmail && !hasPhone) return json({ error: "Email ou téléphone requis" }, 400);
  if (firstName.length > 100 || lastName.length > 100 || email.length > 200 || phone.length > 30) {
    return json({ error: "Champs trop longs" }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    return json({ error: "Supabase non configuré côté serveur." }, 500);
  }
  const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  const leadLabel =
    ({ email: "brochure", telephone: "rappel", portes_ouvertes: "jpo" } as Record<string, string>)[
      leadType
    ] ?? "chatbot";
  const brochureLabel = brochureType ? ` [${brochureType}]` : "";

  try {
    const { error } = await supabase.from("contacts").insert({
      first_name: firstName,
      last_name: lastName,
      email: hasEmail ? email.toLowerCase() : `noemail-${Date.now()}@chatbot.weid`,
      phone: hasPhone ? phone : null,
      source: "chatbot",
      nature_lead: `chatbot-${leadLabel}${brochureLabel}`,
      status: "new",
      notes: contextNote
        ? `Chatbot (${leadLabel}${brochureLabel}) — ${String(contextNote).slice(0, 300)}`
        : `Lead capturé via chatbot WeiD (${leadLabel}${brochureLabel})`,
    });

    if (error) {
      // 23505 = doublon email → on considère que c'est OK (lead déjà connu)
      if ((error as { code?: string }).code === "23505") {
        // doublon : on tente quand même l'envoi de brochure
      } else {
        throw error;
      }
    }

    // Déclenche l'envoi automatique de la brochure si demandé
    const brochureToProgram: Record<string, string> = {
      "prepa-ecg": "prepa-ecg",
      "prepa-scientifique": "prepa-scientifique",
      "school-talents": "school-talents",
      "toutes": "school-talents",
    };
    const program = brochureToProgram[brochureType];
    if (hasEmail && program) {
      try {
        await fetch(`${supabaseUrl}/functions/v1/send-brochure`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${serviceKey}`,
          },
          body: JSON.stringify({
            first_name: firstName,
            last_name: lastName,
            email: email.toLowerCase(),
            phone: hasPhone ? phone : undefined,
            program,
            form_source: "chatbot",
            utm_source: "chatbot",
            utm_medium: "widget",
            utm_campaign: "weid-chat",
          }),
        });
      } catch (e) {
        console.error("[weid-lead] send-brochure failed:", String((e as Error)?.message ?? e));
      }
    }

    // Marque la conversation du chatbot comme convertie (best-effort, non bloquant).
    if (sessionId) {
      try {
        await supabase
          .from("chatbot_conversations")
          .update({ lead_captured: true, lead_captured_at: new Date().toISOString() })
          .eq("session_id", sessionId);
      } catch (e) {
        console.error("[weid-lead] maj lead_captured échouée (ignorée) :", String((e as Error)?.message ?? e));
      }
    }

    return json({ success: true });
  } catch (e) {
    console.error("[weid-lead] erreur Supabase :", String((e as Error)?.message ?? e));
    return json({ error: "Erreur lors de la sauvegarde. Réessayez." }, 500);
  }
});
