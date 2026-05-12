// Edge function appelée depuis le bouton "Recevoir la brochure complète"
// inséré dans l'email de bienvenue Meta. Vérifie le token signé puis
// déclenche send-brochure côté serveur, et redirige vers la page remerciement.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SITE_URL = "https://weid.education";

async function hmacToken(contactId: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(contactId));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const contactId = url.searchParams.get("c");
    const token = url.searchParams.get("t");
    if (!contactId || !token) {
      return Response.redirect(`${SITE_URL}/brochure?program=school-talents`, 302);
    }

    const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const expected = await hmacToken(contactId, secret);
    if (expected !== token) {
      return Response.redirect(`${SITE_URL}/brochure?program=school-talents`, 302);
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, secret);
    const { data: contact } = await supabase
      .from("contacts")
      .select("first_name,last_name,email,phone")
      .eq("id", contactId)
      .maybeSingle();

    if (contact?.email) {
      // Appelle send-brochure côté serveur
      await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-brochure`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? ""}`,
        },
        body: JSON.stringify({
          first_name: contact.first_name,
          last_name: contact.last_name,
          email: contact.email,
          phone: contact.phone,
          program: "school-talents",
          form_source: "meta-welcome-email",
          utm_source: "meta",
          utm_medium: "email",
          utm_campaign: "welcome",
        }),
      }).catch((e) => console.error("send-brochure call failed:", e));

      await supabase.from("contact_activity_logs").insert({
        contact_id: contactId,
        action_type: "brochure_demande_email_meta",
        new_value: "Brochure demandée depuis l'email de bienvenue Meta",
      });
    }

    return Response.redirect(`${SITE_URL}/brochure?program=school-talents&meta=1`, 302);
  } catch (err) {
    console.error("request-meta-brochure error:", err);
    return Response.redirect(`${SITE_URL}/brochure?program=school-talents`, 302);
  }
});
