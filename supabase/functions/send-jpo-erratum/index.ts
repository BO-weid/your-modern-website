import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { getEmailWrapper } from "../_shared/email-templates.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// "18:00" / "18:00:00" / "18h30" -> "18h" / "20h30"
const formatHeure = (h: string | null): string => {
  if (!h) return "";
  if (h.includes("h")) return h;
  if (h.includes(":")) {
    const [hh, mm = "00"] = h.split(":");
    return mm === "00" ? `${parseInt(hh)}h` : `${parseInt(hh)}h${mm}`;
  }
  return h;
};

const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

// "Mercredi 8 juillet 2026"
const formatLongDate = (iso: string): string =>
  capitalize(new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  }));

// "mercredi 8 juillet" (minuscule, sans année)
const formatShortDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

// "8 juillet"
const formatDayMonth = (iso: string): string =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

const buildErratumContent = (
  confirmUrl: string,
  declineUrl: string,
  longDate: string,
  shortDate: string,
  horaire: string,
): string => `
  <p>Toutes nos excuses : un précédent message de relance vous indiquait un horaire et un déroulé qui n'étaient pas les bons. Voici l'<strong>information exacte</strong> pour le ${shortDate}.</p>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
    <tr><td style="background:#1a1a2e;border-radius:10px;padding:22px 24px;">
      <p style="color:#ed7e33;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;margin:0 0 14px 0;font-weight:bold;font-family:Georgia,serif;">Votre rendez-vous</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
        <tr>
          <td style="color:#d7d5e0;font-size:15px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,0.12);font-family:Georgia,serif;">Date</td>
          <td style="color:#ffffff;font-size:15px;font-weight:bold;text-align:right;padding:9px 0;border-bottom:1px solid rgba(255,255,255,0.12);font-family:Georgia,serif;">${longDate}</td>
        </tr>
        <tr>
          <td style="color:#d7d5e0;font-size:15px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,0.12);font-family:Georgia,serif;">Horaire</td>
          <td style="color:#ed7e33;font-size:16px;font-weight:bold;text-align:right;padding:9px 0;border-bottom:1px solid rgba(255,255,255,0.12);font-family:Georgia,serif;">${horaire}</td>
        </tr>
        <tr>
          <td style="color:#d7d5e0;font-size:15px;padding:9px 0;font-family:Georgia,serif;">Lieu</td>
          <td style="color:#ffffff;font-size:15px;font-weight:bold;text-align:right;padding:9px 0;font-family:Georgia,serif;">67 av. Raymond Poincaré, 75016 Paris</td>
        </tr>
      </table>
    </td></tr>
  </table>

  <div class="info-box">
    <p style="font-weight:bold;color:#1a1a2e;font-size:15px;margin:0 0 10px 0;">Au programme de cette réunion d'information</p>
    <p style="margin:0 0 10px 0;">Un format volontairement compact et convivial, animé par la direction de WeiD :</p>
    <ul style="margin:0;padding-left:20px;color:#2a2a2a;font-size:15px;line-height:1.7;">
      <li style="margin-bottom:7px;"><strong>La présentation de WeiD</strong> — notre projet, notre vision et les spécificités du campus.</li>
      <li style="margin-bottom:7px;"><strong>Un temps de questions / réponses</strong> — la prépa au quotidien, nos spécificités, et les modalités de candidature (hors Parcoursup).</li>
      <li style="margin-bottom:0;"><strong>La visite des locaux</strong> (environ 1h30), pour découvrir nos espaces.</li>
    </ul>
    <p style="margin:12px 0 0 0;font-size:14px;color:#666;">Il s'agit d'une réunion d'information, distincte de nos Journées Portes Ouvertes : vous y rencontrez la direction. Les professeurs et nos étudiants, eux, vous accueillent lors des JPO.</p>
  </div>

  <p>Un <strong>lien pour suivre la réunion à distance</strong> vous sera envoyé si vous ne pouvez pas être présent. Nous vous encourageons toutefois à <strong>venir sur place</strong> : nous réservons la visite et de nombreux échanges à celles et ceux qui font le déplacement.</p>

  <p>Pour nous aider à bien vous accueillir, pouvez-vous nous confirmer votre présence en un clic ?</p>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0;">
    <tr><td align="center" style="padding:0 8px;">
      <a href="${confirmUrl}" style="background:#2e8b57;color:#ffffff !important;padding:14px 30px;text-decoration:none;border-radius:8px;font-weight:bold;font-size:15px;display:inline-block;font-family:Georgia,serif;">&#10003; Je confirme ma présence</a>
    </td></tr>
    <tr><td align="center" style="padding:12px 8px 0 8px;">
      <a href="${declineUrl}" style="color:#666;text-decoration:underline;font-size:14px;font-family:Georgia,serif;">Je ne pourrai finalement pas venir</a>
    </td></tr>
  </table>

  <p style="font-size:14px;color:#666;">Vous pouvez aussi simplement répondre à ce mail pour toute question. Encore toutes nos excuses pour la confusion, et au plaisir de vous accueillir.</p>
`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // --- Auth admin only (même contrôle que send-jpo-reminder) ---
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(
      authHeader.replace("Bearer ", ""),
    );
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const admin = createClient(supabaseUrl, supabaseServiceKey);
    const { data: roleRow } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { eventDate, testEmail } = await req.json();
    if (!eventDate || typeof eventDate !== "string") {
      return new Response(JSON.stringify({ error: "eventDate (YYYY-MM-DD) requis" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Horaire réel depuis jpo_dates (défensif : on ne ré-affiche jamais un horaire codé en dur)
    const { data: jpoDate } = await admin
      .from("jpo_dates")
      .select("heure_debut, heure_fin")
      .eq("date_evenement", eventDate)
      .maybeSingle();

    const heureDebut = jpoDate?.heure_debut || "18:00";
    const heureFin = jpoDate?.heure_fin || "20:30";
    const horaire = `${formatHeure(heureDebut)} – ${formatHeure(heureFin)}`;
    const longDate = formatLongDate(eventDate);
    const shortDate = formatShortDate(eventDate);
    const startLabel = formatHeure(heureDebut);
    const subject = `Erratum — votre réunion d'information WeiD du ${formatDayMonth(eventDate)} est à ${startLabel}`;

    // --- Mode TEST : un seul mail vers testEmail, sans toucher la base ---
    if (testEmail && typeof testEmail === "string") {
      const confirmUrl = `https://weid.education/jpo-confirmation?token=apercu-test&action=confirm`;
      const declineUrl = `https://weid.education/jpo-confirmation?token=apercu-test&action=decline`;
      const content = buildErratumContent(confirmUrl, declineUrl, longDate, shortDate, horaire);
      const html = getEmailWrapper(content, "", "", "");
      await resend.emails.send({
        from: "WeiD <contact@weid.education>",
        to: [testEmail],
        reply_to: "contact@weid.one",
        subject: `[TEST] ${subject}`,
        html,
      });
      return new Response(JSON.stringify({ test: true, testEmail }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // --- Mode GROUPÉ : toutes les inscriptions de cette date ---
    const nextDay = new Date(eventDate);
    nextDay.setDate(nextDay.getDate() + 1);
    const nextDayStr = nextDay.toISOString().slice(0, 10);

    const { data: interactions, error: iErr } = await admin
      .from("interactions")
      .select(`
        id, contact_id, event_date, program,
        contact:contacts(id, first_name, last_name, email, civilite)
      `)
      .gte("event_date", eventDate)
      .lt("event_date", nextDayStr);
    if (iErr) throw iErr;

    // Dédoublonnage par email (une personne = un mail, même si plusieurs inscriptions)
    const seen = new Set<string>();
    const targets = (interactions || []).filter((it: any) => {
      const email = it.contact?.email?.toLowerCase();
      if (!email || seen.has(email)) return false;
      seen.add(email);
      return true;
    });

    const expiresAt = new Date(eventDate);
    expiresAt.setDate(expiresAt.getDate() + 2);

    let sent = 0;
    const failed: Array<{ email: string; error: string }> = [];

    for (const it of targets as any[]) {
      const contact = it.contact;
      try {
        const token = crypto.randomUUID();
        const { error: updErr } = await admin
          .from("interactions")
          .update({
            confirmation_token: token,
            confirmation_token_expires_at: expiresAt.toISOString(),
            reminder_sent_at: new Date().toISOString(),
          })
          .eq("id", it.id);
        if (updErr) throw updErr;

        const confirmUrl = `https://weid.education/jpo-confirmation?token=${token}&action=confirm`;
        const declineUrl = `https://weid.education/jpo-confirmation?token=${token}&action=decline`;
        const content = buildErratumContent(confirmUrl, declineUrl, longDate, shortDate, horaire);
        const html = getEmailWrapper(content, contact.first_name || "", contact.civilite || "", contact.last_name || "");

        const emailResponse = await resend.emails.send({
          from: "WeiD <contact@weid.education>",
          to: [contact.email],
          reply_to: "contact@weid.one",
          subject,
          html,
        });

        await admin.from("email_events").insert({
          contact_id: contact.id,
          email_type: "jpo_erratum",
          program: it.program || null,
          subject,
          recipient_email: contact.email,
          resend_email_id: emailResponse.data?.id || null,
          status: "sent",
          sent_at: new Date().toISOString(),
        });
        sent++;
      } catch (e: any) {
        console.error("send-jpo-erratum: échec pour", contact?.email, e);
        failed.push({ email: contact?.email || "?", error: e.message || "erreur" });
      }
    }

    return new Response(
      JSON.stringify({ success: true, sent, failed, total: targets.length }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e: any) {
    console.error("send-jpo-erratum error", e);
    return new Response(JSON.stringify({ error: e.message || "Erreur interne" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
