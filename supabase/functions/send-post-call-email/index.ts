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

// Programme → URL de brochure, libellé affiché
const PROGRAM_INFO: Record<
  string,
  { label: string; brochureUrl: string; calendlyUrl: string }
> = {
  "prepa-ecg": {
    label: "Prépa ECG",
    brochureUrl: "https://weid.education/brochure?program=prepa-ecg",
    calendlyUrl: "https://calendly.com/simon-chaussende/rdv",
  },
  "prepa-scientifique": {
    label: "Prépa Scientifique",
    brochureUrl: "https://weid.education/brochure?program=prepa-scientifique",
    calendlyUrl: "https://calendly.com/simon-chaussende/rdv",
  },
  "school-talents": {
    label: "WeiD School Talents",
    brochureUrl: "https://weid.education/brochure?program=school-talents",
    calendlyUrl:
      "https://calendly.com/francois-libert/echange-avec-f-libert-directeur-du-programme",
  },
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { contactId, program } = await req.json();

    if (!contactId) {
      return new Response(
        JSON.stringify({ error: "contactId requis" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch contact
    const { data: contact, error: contactError } = await supabase
      .from("contacts")
      .select("id, first_name, last_name, email, civilite")
      .eq("id", contactId)
      .single();

    if (contactError || !contact) {
      return new Response(
        JSON.stringify({ error: "Contact non trouvé" }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Determine program info
    const progInfo = PROGRAM_INFO[program] || PROGRAM_INFO["prepa-ecg"];
    const progLabel = progInfo.label;

    // Build email content
    const emailContent = `
      <p>Merci pour notre échange téléphonique. Comme convenu, voici un récapitulatif avec les informations qui pourront vous être utiles.</p>

      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 28px 0; border-collapse: separate;">
        <tr>
          <td width="33%" valign="top" style="padding: 0 4px;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8f7f4; border-radius: 10px; border: 1px solid #e8e4dc;">
              <tr>
                <td style="text-align: center; padding: 20px 12px 8px 12px;">
                  <span style="font-size: 32px; display: block; margin-bottom: 8px;">📄</span>
                  <span style="font-family: Georgia, serif; font-size: 14px; font-weight: bold; color: #1a1a2e; display: block; line-height: 1.3;">Notre brochure</span>
                </td>
              </tr>
              <tr>
                <td style="font-family: Georgia, serif; font-size: 12px; color: #666; text-align: center; padding: 4px 10px 12px 10px; line-height: 1.4;">
                  Découvrez le programme ${progLabel} en détail
                </td>
              </tr>
              <tr>
                <td style="text-align: center; padding: 0 12px 20px 12px;">
                  <a href="${progInfo.brochureUrl}" style="background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color: #1a365d !important; padding: 10px 16px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 12px; display: inline-block; font-family: Georgia, serif;">Télécharger</a>
                </td>
              </tr>
            </table>
          </td>

          <td width="33%" valign="top" style="padding: 0 4px;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8f7f4; border-radius: 10px; border: 1px solid #e8e4dc;">
              <tr>
                <td style="text-align: center; padding: 20px 12px 8px 12px;">
                  <span style="font-size: 32px; display: block; margin-bottom: 8px;">📞</span>
                  <span style="font-family: Georgia, serif; font-size: 14px; font-weight: bold; color: #1a1a2e; display: block; line-height: 1.3;">Prendre rendez-vous</span>
                </td>
              </tr>
              <tr>
                <td style="font-family: Georgia, serif; font-size: 12px; color: #666; text-align: center; padding: 4px 10px 12px 10px; line-height: 1.4;">
                  Échangez avec la direction de WeiD
                </td>
              </tr>
              <tr>
                <td style="text-align: center; padding: 0 12px 20px 12px;">
                  <a href="${progInfo.calendlyUrl}" style="background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color: #1a365d !important; padding: 10px 16px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 12px; display: inline-block; font-family: Georgia, serif;">Réserver un créneau</a>
                </td>
              </tr>
            </table>
          </td>

          <td width="33%" valign="top" style="padding: 0 4px;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8f7f4; border-radius: 10px; border: 1px solid #e8e4dc;">
              <tr>
                <td style="text-align: center; padding: 20px 12px 8px 12px;">
                  <span style="font-size: 32px; display: block; margin-bottom: 8px;">🎓</span>
                  <span style="font-family: Georgia, serif; font-size: 14px; font-weight: bold; color: #1a1a2e; display: block; line-height: 1.3;">Déposer une candidature</span>
                </td>
              </tr>
              <tr>
                <td style="font-family: Georgia, serif; font-size: 12px; color: #666; text-align: center; padding: 4px 10px 12px 10px; line-height: 1.4;">
                  Rejoignez WeiD pour la rentrée 2026
                </td>
              </tr>
              <tr>
                <td style="text-align: center; padding: 0 12px 20px 12px;">
                  <a href="https://weid.education/candidature" style="background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color: #1a365d !important; padding: 10px 16px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 12px; display: inline-block; font-family: Georgia, serif;">Candidater</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <p>N'hésitez pas à revenir vers nous si vous avez la moindre question. Nous serons ravis de vous accompagner dans votre projet.</p>
    `;

    const emailHtml = getEmailWrapper(
      emailContent,
      contact.first_name,
      contact.civilite || "",
      contact.last_name || ""
    );

    const emailSubject = `Suite à notre échange — WeiD ${progLabel}`;

    // Send email
    const emailResponse = await resend.emails.send({
      from: "WeiD <contact@weid.education>",
      to: [contact.email],
      subject: emailSubject,
      html: emailHtml,
    });

    console.log("Post-call email sent:", emailResponse);

    // Record email event
    await supabase.from("email_events").insert({
      contact_id: contact.id,
      email_type: "post_call",
      program: program || null,
      subject: emailSubject,
      recipient_email: contact.email,
      resend_email_id: emailResponse.data?.id || null,
      status: "sent",
      sent_at: new Date().toISOString(),
    });

    // Record interaction
    await supabase.from("interactions").insert({
      contact_id: contact.id,
      interaction_type: "email_envoye",
      comments: `Email récapitulatif post-appel envoyé (${progLabel})`,
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: "Email récapitulatif envoyé",
        email_id: emailResponse.data?.id,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in send-post-call-email:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Erreur interne" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);
