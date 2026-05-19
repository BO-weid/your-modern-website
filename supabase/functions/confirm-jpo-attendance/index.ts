import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Headers used for every HTML response so browsers/proxies cannot
// reinterpret the payload as JSON/plain-text (which would surface the raw
// source to the user instead of the rendered confirmation page).
const htmlHeaders = {
  ...corsHeaders,
  "Content-Type": "text/html; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "no-store",
};

const htmlPage = (title: string, body: string, isError = false): string => `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title} — WeiD</title>
<style>
  body { font-family: Georgia, 'Times New Roman', serif; background:#f8f7f4; margin:0; padding:40px 20px; color:#1a1a2e; }
  .card { max-width: 560px; margin: 60px auto; background:#fff; border-radius: 14px; padding: 48px 36px; box-shadow: 0 8px 30px rgba(0,0,0,0.08); text-align:center; }
  h1 { margin: 0 0 16px 0; font-size: 26px; color: ${isError ? "#a83232" : "#1a1a2e"}; }
  p { font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 14px 0; }
  .icon { font-size: 56px; margin-bottom: 18px; }
  a.btn { display:inline-block; margin-top: 24px; background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color:#1a365d !important; padding: 12px 26px; border-radius: 8px; text-decoration:none; font-weight:600; }
  .brand { text-align:center; color:#888; font-size:13px; margin-top: 30px; }
</style>
</head>
<body>
  <div class="card">${body}</div>
  <div class="brand">© ${new Date().getFullYear()} WeiD · 67 avenue Raymond Poincaré, 75016 Paris</div>
</body>
</html>`;

const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const url = new URL(req.url);
  const token = url.searchParams.get("token") || "";
  const action = url.searchParams.get("action") || "";

  if (!isUuid(token) || (action !== "confirm" && action !== "decline")) {
    return new Response(
      htmlPage("Lien invalide", `
        <div class="icon">⚠️</div>
        <h1>Lien invalide</h1>
        <p>Ce lien n'est pas reconnu. Vous pouvez répondre directement à l'email pour nous indiquer votre présence.</p>
        <a class="btn" href="https://weid.education/portes-ouvertes">Voir nos prochaines JPO</a>
      `, true),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8" } },
    );
  }

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: interaction, error } = await admin
      .from("interactions")
      .select("id, contact_id, event_date, confirmation_token_expires_at, call_confirmed, attended, contact:contacts(first_name)")
      .eq("confirmation_token", token)
      .maybeSingle();

    if (error || !interaction) {
      return new Response(
        htmlPage("Lien introuvable", `
          <div class="icon">🔎</div>
          <h1>Lien introuvable ou déjà utilisé</h1>
          <p>Ce lien n'est plus actif. Si vous souhaitez modifier votre choix, répondez simplement à notre email.</p>
          <a class="btn" href="https://weid.education/portes-ouvertes">Voir nos JPO</a>
        `, true),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8" } },
      );
    }

    const expires = interaction.confirmation_token_expires_at
      ? new Date(interaction.confirmation_token_expires_at)
      : null;
    if (expires && expires.getTime() < Date.now()) {
      return new Response(
        htmlPage("Lien expiré", `
          <div class="icon">⌛</div>
          <h1>Ce lien a expiré</h1>
          <p>Vous pouvez nous écrire directement pour nous indiquer votre choix.</p>
          <a class="btn" href="https://weid.education/portes-ouvertes">Voir nos prochaines JPO</a>
        `, true),
        { status: 410, headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8" } },
      );
    }

    const updates: Record<string, unknown> = {
      reminder_response_at: new Date().toISOString(),
      no_response: false,
    };
    if (action === "confirm") {
      updates.call_confirmed = true;
      updates.attended = false;
    } else {
      updates.attended = true;
      updates.call_confirmed = false;
    }

    const { error: upErr } = await admin
      .from("interactions")
      .update(updates)
      .eq("id", interaction.id);
    if (upErr) throw upErr;

    const firstName = (interaction as any).contact?.first_name || "";
    const greeting = firstName ? `Merci ${firstName} !` : "Merci !";

    const body = action === "confirm"
      ? `
        <div class="icon">✅</div>
        <h1>${greeting}</h1>
        <p>Votre présence à notre Journée Portes Ouvertes est bien enregistrée.</p>
        <p>Nous avons hâte de vous accueillir au 67 avenue Raymond Poincaré, 75016 Paris.</p>
        <a class="btn" href="https://weid.education">Découvrir WeiD</a>
      `
      : `
        <div class="icon">📅</div>
        <h1>${greeting}</h1>
        <p>Nous avons bien noté que vous ne pourrez pas être présent(e) à cette JPO.</p>
        <p>N'hésitez pas à consulter nos prochaines dates ou à nous écrire pour échanger autrement.</p>
        <a class="btn" href="https://weid.education/portes-ouvertes">Voir nos prochaines JPO</a>
      `;

    return new Response(
      htmlPage(action === "confirm" ? "Présence confirmée" : "Réponse enregistrée", body),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8" } },
    );
  } catch (e: any) {
    console.error("confirm-jpo-attendance error", e);
    return new Response(
      htmlPage("Erreur", `
        <div class="icon">⚠️</div>
        <h1>Une erreur est survenue</h1>
        <p>Merci de réessayer plus tard ou de répondre directement à notre email.</p>
      `, true),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8" } },
    );
  }
});
