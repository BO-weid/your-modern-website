import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { getEmailWrapper } from "../_shared/email-templates.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const formatLongDate = (iso: string): string => {
  const d = new Date(iso);
  const txt = d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return txt.charAt(0).toUpperCase() + txt.slice(1);
};

const dayCountdown = (eventIso: string): { label: string; days: number } => {
  const event = new Date(eventIso);
  event.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((event.getTime() - today.getTime()) / 86400000);
  if (days < 0) return { label: "passée", days };
  if (days === 0) return { label: "aujourd'hui", days };
  if (days === 1) return { label: "demain", days };
  return { label: `dans ${days} jours (J-${days})`, days };
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // --- Auth admin only ---
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(
      authHeader.replace("Bearer ", ""),
    );
    if (userError || !userData?.user) {
      console.error("send-jpo-reminder auth error", userError);
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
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
      console.error("send-jpo-reminder forbidden for user", userData.user.id);
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }


    const { interactionId } = await req.json();
    if (!interactionId || typeof interactionId !== "string") {
      return new Response(JSON.stringify({ error: "interactionId requis" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Load interaction + contact
    const { data: interaction, error: iErr } = await admin
      .from("interactions")
      .select(`
        id, contact_id, event_date, program, comments,
        contact:contacts(id, first_name, last_name, email, civilite)
      `)
      .eq("id", interactionId)
      .maybeSingle();
    if (iErr || !interaction) {
      return new Response(JSON.stringify({ error: "Interaction introuvable" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const contact = (interaction as any).contact;
    if (!contact?.email) {
      return new Response(JSON.stringify({ error: "Contact sans email" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!interaction.event_date) {
      return new Response(JSON.stringify({ error: "Pas de date d'événement" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Generate token (UUID v4)
    const token = crypto.randomUUID();
    const expiresAt = new Date(interaction.event_date);
    expiresAt.setDate(expiresAt.getDate() + 2);

    const { error: updErr } = await admin
      .from("interactions")
      .update({
        confirmation_token: token,
        confirmation_token_expires_at: expiresAt.toISOString(),
        reminder_sent_at: new Date().toISOString(),
      })
      .eq("id", interactionId);
    if (updErr) throw updErr;

    const confirmUrl = `https://weid.education/jpo-confirmation?token=${token}&action=confirm`;
    const declineUrl = `https://weid.education/jpo-confirmation?token=${token}&action=decline`;

    const countdown = dayCountdown(interaction.event_date);
    const longDate = formatLongDate(interaction.event_date);
    const firstName = contact.first_name || "";

    const emailContent = `
      <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">
        Nous avons hâte de vous accueillir à notre prochaine <strong>Journée Portes Ouvertes</strong>, qui aura lieu <strong>${countdown.label}</strong>.
      </p>

      <div style="margin: 24px 0; padding: 20px; background-color: #1a1a2e; border-radius: 10px; text-align: center;">
        <p style="font-family: Georgia, serif; font-size: 14px; color: #b8860b; letter-spacing: 1px; text-transform: uppercase; margin: 0 0 6px 0;">📅 ${countdown.days <= 0 ? "C'est aujourd'hui" : `J-${countdown.days}`}</p>
        <p style="font-family: Georgia, serif; font-size: 20px; color: #ffffff; font-weight: bold; margin: 0;">${longDate}</p>
        <p style="font-family: Georgia, serif; font-size: 14px; color: #cccccc; margin: 8px 0 0 0;">67 avenue Raymond Poincaré, 75016 Paris</p>
      </div>

      <div style="margin: 28px 0; padding: 20px 22px; background-color: #faf7f2; border-left: 3px solid #b8860b; border-radius: 6px;">
        <p style="font-family: Georgia, serif; font-size: 15px; color: #1a1a2e; font-weight: bold; letter-spacing: 0.5px; text-transform: uppercase; margin: 0 0 16px 0;">Déroulé de l'après-midi</p>

        <p style="font-family: Georgia, serif; font-size: 15px; line-height: 1.6; color: #333; margin: 0 0 4px 0;"><strong style="color: #1a1a2e;">14h30 — Accueil</strong></p>
        <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0 0 14px 0;">David Colle et Simon Chaussende, les fondateurs de WeiD, ouvriront la session en vous présentant notre projet, notre vision et les spécificités de notre campus.</p>

        <p style="font-family: Georgia, serif; font-size: 15px; line-height: 1.6; color: #333; margin: 0 0 4px 0;"><strong style="color: #1a1a2e;">15h00 — Le mot des professeurs</strong></p>
        <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0 0 14px 0;">Nos enseignants viendront présenter leur approche pédagogique et le quotidien des élèves en classe.</p>

        <p style="font-family: Georgia, serif; font-size: 15px; line-height: 1.6; color: #333; margin: 0 0 4px 0;"><strong style="color: #1a1a2e;">15h45 — Questions / Réponses</strong></p>
        <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0 0 6px 0;">Un temps d'échange structuré autour de trois sujets :</p>
        <ul style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0 0 14px 0; padding-left: 20px;">
          <li style="margin-bottom: 6px;"><strong>La prépa au quotidien</strong> : emploi du temps type, rythme, organisation des mathématiques en ECG, option SI en MPSI.</li>
          <li style="margin-bottom: 6px;"><strong>Nos spécificités</strong> : méthodologie, majeures &amp; cartes blanches, accompagnement individualisé, météo de la semaine, état d'esprit (séminaire, semaine au ski), sport, intégration des outils d'IA.</li>
          <li style="margin-bottom: 0;"><strong>Les candidatures</strong> : processus, articulation avec Parcoursup, et l'accompagnement que nous proposons dès février ainsi que pendant le Summer Camp.</li>
        </ul>

        <p style="font-family: Georgia, serif; font-size: 15px; line-height: 1.6; color: #333; margin: 0 0 4px 0;"><strong style="color: #1a1a2e;">16h00 — Khôlle en direct</strong></p>
        <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0 0 14px 0;">La khôlle est un <strong>oral individuel d'une vingtaine de minutes</strong> face à un professeur : l'élève dispose d'environ dix minutes pour traiter un sujet, avant d'échanger avec l'examinateur qui le questionne. Pilier de la prépa (trois khôlles par semaine), elle forge la rigueur et prépare aux oraux des concours. Vous assisterez à une démonstration en conditions réelles, pour vous plonger dans l'un des moments-clés de la vie en prépa.</p>

        <p style="font-family: Georgia, serif; font-size: 15px; line-height: 1.6; color: #333; margin: 0 0 4px 0;"><strong style="color: #1a1a2e;">16h30 — Échange avec nos étudiants &amp; visite du campus</strong></p>
        <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0;">Un moment plus informel pour discuter librement avec nos étudiants actuels et découvrir nos espaces.</p>
      </div>

      <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">
        Pour nous aider à bien vous accueillir, pouvez-vous nous confirmer votre présence en un clic ?
      </p>

      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 28px 0;">
        <tr>
          <td align="center" style="padding: 0 8px;">
            <a href="${confirmUrl}" style="background: linear-gradient(135deg, #2e8b57 0%, #3cb371 100%); color: #ffffff !important; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; display: inline-block; font-family: Georgia, serif;">✓ Je confirme ma présence</a>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding: 12px 8px 0 8px;">
            <a href="${declineUrl}" style="color: #666; text-decoration: underline; font-size: 14px; font-family: Georgia, serif;">Je ne pourrai finalement pas venir</a>
          </td>
        </tr>
      </table>

      <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #666; margin: 24px 0 0 0;">
        Vous pouvez aussi simplement répondre à ce mail si vous avez la moindre question.
      </p>
    `;

    const emailHtml = getEmailWrapper(emailContent, firstName, contact.civilite || "", contact.last_name || "");
    const subject = countdown.days <= 0
      ? `Votre JPO WeiD est aujourd'hui — confirmez votre présence`
      : `JPO WeiD ${countdown.days === 1 ? "demain" : `dans ${countdown.days} jours`} — confirmez votre présence`;

    const emailResponse = await resend.emails.send({
      from: "WeiD <contact@weid.education>",
      to: [contact.email],
      reply_to: "contact@weid.one",
      subject,
      html: emailHtml,
    });

    // Log event
    await admin.from("email_events").insert({
      contact_id: contact.id,
      email_type: "jpo_reminder",
      program: interaction.program || null,
      subject,
      recipient_email: contact.email,
      resend_email_id: emailResponse.data?.id || null,
      status: "sent",
      sent_at: new Date().toISOString(),
    });

    return new Response(
      JSON.stringify({ success: true, email_id: emailResponse.data?.id, days: countdown.days }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e: any) {
    console.error("send-jpo-reminder error", e);
    return new Response(JSON.stringify({ error: e.message || "Erreur interne" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
