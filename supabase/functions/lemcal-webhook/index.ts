// ============================================================================
// lemcal-webhook
// ----------------------------------------------------------------------------
// POURQUOI : quand quelqu'un réserve un RDV « Entretien WeiD Ascension » sur
// lemcal, on veut que sa carte avance TOUTE SEULE en colonne « RDV » du pipe
// CRM Ascension (sans saisie manuelle).
//
// CE QUE FAIT CE WEBHOOK : pour chaque réservation reçue de lemcal :
//   1. on retrouve le contact par email ;
//   2. on crée / met à jour son `ascension_dossiers` en étape « rdv » (+ date),
//      SANS jamais faire régresser un lead déjà plus loin dans le pipe.
//
// CONFIG LEMCAL (à faire une fois déployé) : dans lemcal → automatisations /
// webhooks → « nouveau RDV » → URL :
//   https://<project-ref>.supabase.co/functions/v1/lemcal-webhook
//
// ⚠️ Le FORMAT EXACT du payload lemcal n'est pas encore confirmé → extraction
// DÉFENSIVE (email + date cherchés dans les champs usuels / récursivement) et on
// LOG le payload brut : au premier vrai message reçu, on cale l'extraction dessus.
//
// ⚠️ verify_jwt = false (lemcal n'envoie pas de JWT) → déclaré dans config.toml.
// ============================================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Ordre du tunnel (v2) : on ne fait jamais RÉGRESSER un lead déjà plus avancé.
const STAGE_ORDER: Record<string, number> = {
  brochure: 0,
  lead_marketing: 1,
  rdv: 2,
  reflexion: 3,
  gagne: 4,
  vivier: 5,
  perdu: 6,
};

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Première chaîne ressemblant à un email, cherchée récursivement dans le payload.
function findEmail(root: unknown): string | null {
  const seen = new Set<unknown>();
  const walk = (v: unknown): string | null => {
    if (typeof v === "string") return EMAIL_RE.test(v.trim()) ? v.trim().toLowerCase() : null;
    if (!v || typeof v !== "object" || seen.has(v)) return null;
    seen.add(v);
    for (const val of Object.values(v as Record<string, unknown>)) {
      const found = walk(val);
      if (found) return found;
    }
    return null;
  };
  return walk(root);
}

// Date de début plausible (champs usuels des outils de réservation).
function findStart(p: any): string | null {
  const cands = [
    p?.startTime, p?.start_time, p?.start, p?.event?.start, p?.event?.startTime,
    p?.event?.start_time, p?.booking?.start, p?.booking?.startTime, p?.data?.startTime,
    p?.data?.start_time, p?.payload?.startTime, p?.invitee?.start_time, p?.scheduled_at,
    p?.startsAt, p?.date,
  ];
  for (const c of cands) {
    if (typeof c === "string" && !Number.isNaN(Date.parse(c))) return new Date(c).toISOString();
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const payload = await req.json().catch(() => ({}));
    // Log volontaire du payload brut : sert à caler l'extraction sur un vrai message lemcal.
    console.log("lemcal-webhook payload:", JSON.stringify(payload));

    const email = findEmail(payload);
    const rdvDate = findStart(payload);

    if (!email) {
      console.warn("lemcal-webhook: aucun email trouvé dans le payload");
      return json({ ok: true, note: "no email found — payload logged for inspection" });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: contact } = await supabase
      .from("contacts")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (!contact) {
      console.warn("lemcal-webhook: pas de contact pour", email);
      return json({ ok: true, note: "no matching contact" });
    }

    const { data: existing } = await supabase
      .from("ascension_dossiers")
      .select("stage, source_entry")
      .eq("contact_id", contact.id)
      .maybeSingle();

    // Où placer la carte après une réservation :
    //  - déjà GAGNÉ : on ne touche à rien (c'est un client, le RDV est un suivi) ;
    //  - VIVIER ou PERDU : il reprend rendez-vous de lui-même = RÉACTIVATION,
    //    on le fait revenir dans le tunnel en « rdv » (c'est tout l'intérêt du vivier) ;
    //  - déjà plus avancé que « rdv » (réflexion) : on ne le fait pas régresser ;
    //  - sinon : « rdv ».
    const prev = existing?.stage;
    const newStage =
      prev === "gagne"
        ? "gagne"
        : prev && prev !== "vivier" && prev !== "perdu" && STAGE_ORDER[prev] > STAGE_ORDER["rdv"]
          ? prev
          : "rdv";

    const patch: Record<string, unknown> = {
      contact_id: contact.id,
      stage: newStage,
      source_entry: existing?.source_entry ?? "lemcal",
    };
    if (rdvDate) patch.rdv_date = rdvDate;

    const { error } = await supabase
      .from("ascension_dossiers")
      .upsert(patch, { onConflict: "contact_id" });

    if (error) {
      console.error("lemcal-webhook: erreur upsert dossier:", error);
      return json({ ok: false, error: error.message }, 500);
    }

    console.log("lemcal-webhook: dossier avancé", email, "→", newStage, rdvDate ?? "(sans date)");
    return json({ ok: true, stage: newStage });
  } catch (e) {
    console.error("lemcal-webhook error:", e);
    // On acquitte quand même (200) pour éviter que lemcal ne renvoie en boucle.
    return json({ ok: true, note: "error logged" });
  }
});
