import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { sendSlackNotification } from "../_shared/slack-notifications.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ConfirmationRequest {
  enrollmentId: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { enrollmentId }: ConfirmationRequest = await req.json();
    
    console.log("Sending confirmation email for enrollment:", enrollmentId);

    // Get enrollment with stage and contact details
    const { data: enrollment, error: fetchError } = await supabase
      .from("stage_enrollments")
      .select(`
        id,
        amount_paid_cents,
        invoice_url,
        invoice_number,
        paid_at,
        stage:stages(title, subtitle, dates_text, location, address, calendly_url),
        contact:contacts(first_name, last_name, email)
      `)
      .eq("id", enrollmentId)
      .single();

    if (fetchError || !enrollment) {
      console.error("Enrollment not found:", fetchError);
      throw new Error("Enrollment not found");
    }

    const stage = enrollment.stage as unknown as { title: string; subtitle: string; dates_text: string; location: string; address: string; calendly_url: string | null };
    const contact = enrollment.contact as unknown as { first_name: string; last_name: string; email: string };

    const amountFormatted = enrollment.amount_paid_cents 
      ? `${(enrollment.amount_paid_cents / 100).toFixed(2)} €` 
      : 'N/A';

    const siteUrl = Deno.env.get("SITE_URL") || 'https://weid.one';
    const confirmationUrl = `${siteUrl}/formations/prepa-ecg/stages/confirmation?enrollment_id=${enrollmentId}`;
    const calendlyUrl = stage.calendly_url || 'https://calendly.com/simon-chaussende/rdv';

    const emailHtml = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #0f766e 0%, #14b8a6 100%); padding: 40px 40px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                ✓ Inscription confirmée
              </h1>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              <p style="margin: 0 0 20px; font-size: 18px; color: #333;">
                Bonjour <strong>${contact.first_name}</strong>,
              </p>
              
              <p style="margin: 0 0 30px; font-size: 16px; color: #666; line-height: 1.6;">
                Nous vous confirmons votre inscription au stage. Voici le récapitulatif :
              </p>

              <!-- Stage Details Box -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f8f9fa; border-radius: 8px; margin-bottom: 30px;">
                <tr>
                  <td style="padding: 24px;">
                    <h2 style="margin: 0 0 8px; font-size: 20px; color: #0f766e;">
                      ${stage.title}
                    </h2>
                    ${stage.subtitle ? `<p style="margin: 0 0 16px; font-size: 14px; color: #666;">${stage.subtitle}</p>` : ''}
                    
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                      <tr>
                        <td style="padding: 8px 0;">
                          <strong style="color: #333;">📅 Dates :</strong>
                          <span style="color: #666;"> ${stage.dates_text || 'À confirmer'}</span>
                        </td>
                      </tr>
                      ${stage.location ? `
                      <tr>
                        <td style="padding: 8px 0;">
                          <strong style="color: #333;">📍 Lieu :</strong>
                          <span style="color: #666;"> ${stage.location}${stage.address ? `, ${stage.address}` : ''}</span>
                        </td>
                      </tr>
                      ` : ''}
                      <tr>
                        <td style="padding: 8px 0;">
                          <strong style="color: #333;">💰 Montant payé :</strong>
                          <span style="color: #0f766e; font-weight: 600;"> ${amountFormatted}</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- CTA Button - View Confirmation -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td style="text-align: center; padding-bottom: 20px;">
                    <a href="${confirmationUrl}" style="display: inline-block; background: linear-gradient(135deg, #0f766e 0%, #14b8a6 100%); color: #ffffff; text-decoration: none; padding: 16px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                      Voir ma confirmation
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Appointment Section -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #fef3c7; border-radius: 8px; margin: 20px 0;">
                <tr>
                  <td style="padding: 24px;">
                    <h3 style="margin: 0 0 12px; font-size: 16px; color: #92400e;">
                      📞 Prenez rendez-vous
                    </h3>
                    <p style="margin: 0 0 16px; font-size: 14px; color: #78350f; line-height: 1.5;">
                      Pour préparer au mieux votre stage, nous vous invitons à prendre rendez-vous avec notre équipe pédagogique.
                    </p>
                    <a href="${calendlyUrl}" style="display: inline-block; background-color: #92400e; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                      Réserver un créneau
                    </a>
                  </td>
                </tr>
              </table>

              ${enrollment.invoice_url ? `
              <!-- Invoice Link -->
              <p style="margin: 20px 0; text-align: center;">
                <a href="${enrollment.invoice_url}" style="color: #0f766e; text-decoration: underline; font-size: 14px;">
                  📄 Télécharger ma facture${enrollment.invoice_number ? ` (${enrollment.invoice_number})` : ''}
                </a>
              </p>
              ` : ''}

              <!-- Footer Text -->
              <p style="margin: 30px 0 0; font-size: 14px; color: #666; line-height: 1.6;">
                Si vous avez des questions, n'hésitez pas à nous contacter par email à 
                <a href="mailto:contact@weid.one" style="color: #0f766e;">contact@weid.one</a>.
              </p>

              <p style="margin: 20px 0 0; font-size: 14px; color: #666;">
                À très bientôt,<br>
                <strong>L'équipe WEID Prépa</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8f9fa; padding: 24px 40px; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #999;">
                WEID Prépa - Formation d'excellence
              </p>
              <p style="margin: 8px 0 0; font-size: 12px; color: #999;">
                © ${new Date().getFullYear()} WEID. Tous droits réservés.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    const { data: emailResult, error: emailError } = await resend.emails.send({
      from: "WeiD <contact@weid.education>",
      to: [contact.email],
      subject: `✓ Confirmation d'inscription - ${stage.title}`,
      html: emailHtml,
    });

    if (emailError) {
      console.error("Error sending email:", emailError);
      throw new Error(`Failed to send email: ${emailError.message}`);
    }

    console.log("Confirmation email sent successfully:", emailResult);

    // ── Slack notification to #inbound-stage ──────────────────────
    sendSlackNotification({
      leadType: 'stage_enrollment',
      contactName: `${contact.first_name} ${contact.last_name}`,
      email: contact.email,
      program: 'stage-enrollment',
      details: {
        'Stage': stage.title,
        ...(stage.subtitle ? { 'Détails': stage.subtitle } : {}),
        ...(stage.dates_text ? { 'Dates': stage.dates_text } : {}),
        'Montant': amountFormatted,
      },
    }).catch(err => console.error('Slack notification error:', err));

    return new Response(
      JSON.stringify({ success: true, emailId: emailResult?.id }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error sending confirmation:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
