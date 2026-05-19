import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { getEmailWrapper } from "../_shared/email-templates.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Brochure metadata
const BROCHURE_FILES: Record<string, { label: string; filename: string; description: string }> = {
  "prepa-ecg": {
    label: "Prépa ECG",
    filename: "brochure-prepa-ecg.pdf",
    description: "Programme WeiD Prépa ECG — Classes préparatoires économiques et commerciales",
  },
  "prepa-scientifique": {
    label: "Prépa Scientifique",
    filename: "brochure-prepa-scientifiq.pdf",
    description: "Programme WeiD Prépa MPSI/PCSI — Classes préparatoires scientifiques",
  },
  "school-talents": {
    label: "School of Talents",
    filename: "Brochure_WeiD_School_Talents.pdf",
    description: "Programme WeiD School Talents — L'école des sportifs et artistes de haut niveau",
  },
  "summer-camp": {
    label: "Summer Camp",
    filename: "PLAQUETTE_SUMMERCAMP_WEID.pdf",
    description: "Stages d'été WeiD — Tennis & Aventure",
  },
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      contactId,
      contactEmail,
      contactFirstName,
      contactLastName,
      contactCivilite,
      brochures,
      includeJPODates,
      includeEventsLink,
      customMessage,
      tone: rawTone,
    } = await req.json();

    const tone: "followup" | "cold" = rawTone === "cold" ? "cold" : "followup";

    if (!contactId || !contactEmail) {
      return new Response(
        JSON.stringify({ error: "contactId et contactEmail requis" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Build brochure download URLs
    const brochureLinks: Array<{ label: string; url: string; description: string }> = [];
    if (brochures && brochures.length > 0) {
      for (const brochureId of brochures) {
        const info = BROCHURE_FILES[brochureId];
        if (info) {
          brochureLinks.push({
            label: info.label,
            url: `${supabaseUrl}/storage/v1/object/public/brochures/${info.filename}`,
            description: info.description,
          });
        }
      }
    }

    // Fetch upcoming JPO dates
    let jpoDatesHtml = "";
    if (includeJPODates) {
      const today = new Date().toISOString().split("T")[0];
      const { data: jpoDates } = await supabase
        .from("jpo_dates")
        .select("*")
        .eq("is_active", true)
        .eq("event_type", "jpo")
        .gte("date_evenement", today)
        .order("date_evenement", { ascending: true })
        .limit(4);

      if (jpoDates && jpoDates.length > 0) {
        const dateItems = jpoDates.map((d: any) => {
          const date = new Date(d.date_evenement);
          const formatted = date.toLocaleDateString("fr-FR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          });
          const capitalizedDate = formatted.charAt(0).toUpperCase() + formatted.slice(1);
          const time = d.heure_debut && d.heure_fin
            ? ` — ${d.heure_debut.replace(":", "h")} à ${d.heure_fin.replace(":", "h")}`
            : "";

          if (tone === "cold") {
            const isoDate = (d.date_evenement as string).split("T")[0];
            const signupUrl = `https://weid.education/portes-ouvertes?date=${isoDate}`;
            return `
              <tr><td style="padding: 6px 0;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff; border:1px solid #e1e8e1; border-radius:8px;">
                  <tr>
                    <td style="padding: 14px 16px; font-family: Georgia, serif;">
                      <p style="margin:0; font-size:15px; color:#1a1a2e; font-weight:bold;">${capitalizedDate}</p>
                      <p style="margin:4px 0 0 0; font-size:13px; color:#666;">${time.replace(/^ — /, "")}</p>
                    </td>
                    <td width="140" align="right" style="padding: 12px 14px;">
                      <a href="${signupUrl}" style="background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color:#1a365d !important; padding: 9px 14px; text-decoration:none; border-radius:6px; font-weight:600; font-size:12px; font-family: Georgia, serif; display:inline-block;">Je m'inscris →</a>
                    </td>
                  </tr>
                </table>
              </td></tr>
            `;
          }

          return `<li style="font-family: Georgia, serif; font-size: 15px; color: #333; margin-bottom: 8px; line-height: 1.5;">${capitalizedDate}${time}</li>`;
        }).join("");

        const innerList = tone === "cold"
          ? `<table width="100%" cellpadding="0" cellspacing="0" border="0">${dateItems}</table>`
          : `<ul style="margin: 0; padding-left: 20px;">${dateItems}</ul>`;

        jpoDatesHtml = `
          <div style="margin: 24px 0; padding: 20px; background-color: #f0f7f0; border-radius: 10px; border: 1px solid #d4edda;">
            <p style="font-family: Georgia, serif; font-size: 16px; font-weight: bold; color: #1a1a2e; margin: 0 0 12px 0;">
              📅 Prochaines Journées Portes Ouvertes
            </p>
            ${innerList}
            <p style="font-family: Georgia, serif; font-size: 14px; color: #666; margin: 12px 0 0 0;">
              <a href="https://weid.education/portes-ouvertes" style="color: #b8860b; text-decoration: underline; font-family: Georgia, serif;">S'inscrire à une JPO →</a>
            </p>
          </div>
        `;
      }
    }

    // Build brochures section
    let brochuresHtml = "";
    if (brochureLinks.length > 0) {
      const brochureCards = brochureLinks.map((b) => `
        <tr>
          <td style="padding: 8px 0;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8f7f4; border-radius: 10px; border: 1px solid #e8e4dc;">
              <tr>
                <td style="padding: 16px 20px;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td valign="middle" style="font-family: Georgia, serif;">
                        <span style="font-size: 18px; margin-right: 10px;">📄</span>
                        <span style="font-size: 15px; font-weight: bold; color: #1a1a2e;">${b.label}</span>
                        <br>
                        <span style="font-size: 13px; color: #666; line-height: 1.4;">${b.description}</span>
                      </td>
                      <td width="130" valign="middle" style="text-align: right;">
                        <a href="${b.url}" style="background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color: #1a365d !important; padding: 10px 16px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 12px; display: inline-block; font-family: Georgia, serif;">Télécharger</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      `).join("");

      brochuresHtml = `
        <p style="font-family: Georgia, serif; font-size: 16px; font-weight: bold; color: #1a1a2e; margin: 24px 0 8px 0;">
          📚 Vos brochures
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          ${brochureCards}
        </table>
      `;
    }

    // Events link
    let eventsLinkHtml = "";
    if (includeEventsLink) {
      eventsLinkHtml = `
        <div style="text-align: center; margin: 24px 0;">
          <a href="https://weid.education/evenements" style="background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color: #1a365d !important; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block; font-family: Georgia, serif;">
            Voir tous nos événements →
          </a>
        </div>
      `;
    }

    // Custom message
    const customMessageHtml = customMessage
      ? `<p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">${customMessage.replace(/\n/g, "<br>")}</p>`
      : "";

    // Intro / outro depend on tone
    const introHtml = tone === "cold"
      ? `<p>Nous souhaitions partager avec vous nos prochaines dates de Journées Portes Ouvertes ainsi que nos brochures&nbsp;: c'est l'occasion de découvrir concrètement comment WeiD pourrait accompagner votre projet.</p>`
      : `<p>Suite à notre échange, voici un récapitulatif des informations qui pourront vous être utiles pour votre projet d'études.</p>`;

    const outroHtml = tone === "cold"
      ? `<p>Si vous souhaitez en discuter ou réserver une visite, il suffit de répondre à ce mail ou de cliquer sur l'une des dates ci-dessus.</p>`
      : `<p>N'hésitez pas à revenir vers nous si vous avez la moindre question. Nous serons ravis de vous accompagner dans votre projet.</p>`;

    // Assemble email content
    const emailContent = `
      ${customMessageHtml}
      ${introHtml}
      ${brochuresHtml}
      ${jpoDatesHtml}
      ${eventsLinkHtml}
      ${outroHtml}
    `;

    const emailHtml = getEmailWrapper(
      emailContent,
      contactFirstName,
      contactCivilite || "",
      contactLastName || ""
    );

    // Build subject
    const brochureLabels = brochureLinks.map((b) => b.label);
    let emailSubject = "Récapitulatif — WeiD";
    if (tone === "cold") {
      if (brochureLabels.length > 0 && includeJPODates) {
        emailSubject = `Découvrez WeiD — brochures + prochaines JPO`;
      } else if (brochureLabels.length > 0) {
        emailSubject = `Découvrez WeiD — nos brochures`;
      } else {
        emailSubject = `Découvrez WeiD — nos prochaines Journées Portes Ouvertes`;
      }
    } else if (brochureLabels.length === 1) {
      emailSubject = `Votre brochure ${brochureLabels[0]} — WeiD`;
    } else if (brochureLabels.length > 1) {
      emailSubject = `Vos brochures — WeiD`;
    } else if (includeJPODates) {
      emailSubject = `Prochaines dates JPO — WeiD`;
    }

    // Send email (cold tone => add reply_to so replies arrive in inbox)
    const emailResponse = await resend.emails.send({
      from: "WeiD <contact@weid.education>",
      to: [contactEmail],
      subject: emailSubject,
      html: emailHtml,
      reply_to: "contact@weid.one",
    });

    console.log("Recap email sent:", emailResponse);

    // Build summary for interaction record
    const sentItems: string[] = [];
    if (brochureLinks.length > 0) sentItems.push(`Brochures: ${brochureLabels.join(", ")}`);
    if (includeJPODates) sentItems.push("Dates JPO");
    if (includeEventsLink) sentItems.push("Lien événements");
    if (customMessage) sentItems.push("Message personnalisé");

    // Record email event
    await supabase.from("email_events").insert({
      contact_id: contactId,
      email_type: tone === "cold" ? "recap_cold" : "recap",
      subject: emailSubject,
      recipient_email: contactEmail,
      resend_email_id: emailResponse.data?.id || null,
      status: "sent",
      sent_at: new Date().toISOString(),
    });

    // Record interaction
    await supabase.from("interactions").insert({
      contact_id: contactId,
      interaction_type: "email_envoye",
      comments: `Email récapitulatif envoyé${tone === "cold" ? " (mode réactivation)" : ""} (${sentItems.join(", ")})`,
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: "Email récapitulatif envoyé",
        email_id: emailResponse.data?.id,
        sent_items: sentItems,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error in send-recap-email:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Erreur interne" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
