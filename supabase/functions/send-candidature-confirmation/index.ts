import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendSlackNotification } from "../_shared/slack-notifications.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CandidatureConfirmationRequest {
  contactId: string;
  candidatureId: string;
  email: string;
  firstName: string;
  lastName: string;
  program: string;
  niveau?: string;
}

const programLabels: Record<string, string> = {
  'prepa-ecg': 'Prépa ECG',
  'prepa-mpsi': 'Prépa MPSI',
  'school-talents': 'School Talents',
  'WeiD Prépa ECG': 'Prépa ECG',
  'WeiD Prépa MPSI/MP2I': 'Prépa MPSI/MP2I',
  'WeiD School Talents': 'School Talents',
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: CandidatureConfirmationRequest = await req.json();
    console.log("Received candidature confirmation request:", data);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const programLabel = programLabels[data.program] || data.program;

    // Email HTML for the candidate
    const candidateEmailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Confirmation de votre candidature</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8f9fa;">
        <table role="presentation" style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 40px 20px;">
              <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%); padding: 40px 30px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">WeiD Education</h1>
                    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 14px;">L'excellence accessible</p>
                  </td>
                </tr>
                
                <!-- Success Banner -->
                <tr>
                  <td style="background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); padding: 20px 30px; text-align: center;">
                    <p style="color: #ffffff; margin: 0; font-size: 18px; font-weight: 600;">
                      ✓ Candidature reçue avec succès
                    </p>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <h2 style="color: #1a365d; margin: 0 0 20px 0; font-size: 22px;">
                      Bonjour ${data.firstName},
                    </h2>
                    
                    <p style="color: #4a5568; line-height: 1.7; margin: 0 0 20px 0;">
                      Nous avons le plaisir de confirmer la bonne réception de votre candidature pour notre programme <strong>${programLabel}</strong>.
                    </p>
                    
                    <div style="background-color: #f7fafc; border-radius: 12px; padding: 25px; margin: 25px 0; border-left: 4px solid #c9a227;">
                      <p style="color: #718096; margin: 0 0 15px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">
                        Récapitulatif de votre candidature
                      </p>
                      <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                          <td style="padding: 8px 0; color: #718096; width: 140px;">Candidat</td>
                          <td style="padding: 8px 0; color: #2d3748; font-weight: 500;">${data.firstName} ${data.lastName}</td>
                        </tr>
                        <tr>
                          <td style="padding: 8px 0; color: #718096;">Programme</td>
                          <td style="padding: 8px 0; color: #2d3748; font-weight: 500;">${programLabel}</td>
                        </tr>
                        ${data.niveau ? `
                        <tr>
                          <td style="padding: 8px 0; color: #718096;">Niveau</td>
                          <td style="padding: 8px 0; color: #2d3748; font-weight: 500;">${data.niveau}</td>
                        </tr>
                        ` : ''}
                        <tr>
                          <td style="padding: 8px 0; color: #718096;">Date</td>
                          <td style="padding: 8px 0; color: #2d3748; font-weight: 500;">${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</td>
                        </tr>
                      </table>
                    </div>
                    
                    <h3 style="color: #1a365d; margin: 30px 0 15px 0; font-size: 18px;">
                      Prochaines étapes
                    </h3>
                    
                    <div style="margin-bottom: 25px;">
                      <div style="display: flex; margin-bottom: 12px;">
                        <span style="background-color: #c9a227; color: #1a365d; width: 28px; height: 28px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px; margin-right: 12px; flex-shrink: 0;">1</span>
                        <p style="color: #4a5568; margin: 0; line-height: 1.6;">Notre équipe pédagogique va examiner attentivement votre dossier.</p>
                      </div>
                      <div style="display: flex; margin-bottom: 12px;">
                        <span style="background-color: #c9a227; color: #1a365d; width: 28px; height: 28px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px; margin-right: 12px; flex-shrink: 0;">2</span>
                        <p style="color: #4a5568; margin: 0; line-height: 1.6;">Nous vous contacterons sous <strong>7 jours ouvrés</strong> pour vous informer de la suite.</p>
                      </div>
                      <div style="display: flex;">
                        <span style="background-color: #c9a227; color: #1a365d; width: 28px; height: 28px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px; margin-right: 12px; flex-shrink: 0;">3</span>
                        <p style="color: #4a5568; margin: 0; line-height: 1.6;">Si votre profil correspond, nous organiserons un entretien pour mieux vous connaître.</p>
                      </div>
                    </div>
                    
                    <p style="color: #4a5568; line-height: 1.7; margin: 20px 0;">
                      Si vous avez des questions ou souhaitez compléter votre dossier, n'hésitez pas à nous contacter.
                    </p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                      <a href="https://weid.education/portes-ouvertes" style="display: inline-block; background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color: #1a365d; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; margin-right: 10px;">
                        Nos Portes Ouvertes
                      </a>
                    </div>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="background-color: #f7fafc; padding: 25px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                    <p style="color: #718096; margin: 0 0 10px 0; font-size: 14px;">
                      <strong>WeiD Education</strong> - L'excellence accessible
                    </p>
                    <p style="color: #a0aec0; margin: 0; font-size: 12px;">
                      📧 <a href="mailto:contact@weid.one" style="color: #a0aec0;">contact@weid.one</a> | 📞 +33 (0) 7 56 84 67 57
                    </p>
                    <p style="color: #a0aec0; margin: 8px 0 0 0; font-size: 12px;">
                      67 avenue Raymond Poincaré, 75017 Paris
                    </p>
                    <p style="color: #a0aec0; margin: 10px 0 0 0; font-size: 11px;">
                      © ${new Date().getFullYear()} WeiD Education. Tous droits réservés.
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

    // Send confirmation email to candidate
    console.log("Sending candidature confirmation email to:", data.email);
    const emailResponse = await resend.emails.send({
      from: "WeiD Admissions <admissions@weid.education>",
      to: [data.email],
      subject: `Candidature reçue - ${programLabel} | WeiD Education`,
      html: candidateEmailHtml,
    });

    console.log("Candidate email sent:", emailResponse);

    // Admin notification email
    const adminEmailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Nouvelle candidature reçue</title>
      </head>
      <body style="margin: 0; padding: 20px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8f9fa;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.08);">
          <h2 style="color: #1a365d; margin: 0 0 20px 0;">🎓 Nouvelle candidature</h2>
          
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #718096; width: 120px;">Candidat</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #2d3748; font-weight: 500;">${data.firstName} ${data.lastName}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #718096;">Email</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #2d3748;">
                <a href="mailto:${data.email}" style="color: #3182ce;">${data.email}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #718096;">Programme</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #2d3748; font-weight: 500;">${programLabel}</td>
            </tr>
            ${data.niveau ? `
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #718096;">Niveau</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #2d3748;">${data.niveau}</td>
            </tr>
            ` : ''}
          </table>
          
          <div style="text-align: center; margin-top: 25px;">
            <a href="https://weid.education/admin/candidatures" style="display: inline-block; background: linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%); color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">
              Voir la candidature
            </a>
          </div>
          
          <p style="color: #a0aec0; margin: 20px 0 0 0; font-size: 12px; text-align: center;">
            Candidature reçue le ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </body>
      </html>
    `;

    const adminEmailResponse = await resend.emails.send({
      from: "WeiD Admissions <admissions@weid.education>",
      to: ["admissions@weid.education", "contact@weid.education"],
      reply_to: data.email,
      subject: `[Candidature] ${programLabel} - ${data.firstName} ${data.lastName}`,
      html: adminEmailHtml,
    });

    console.log("Admin notification email sent:", adminEmailResponse);

    // Send Slack notification (best effort)
    const slackWebhook = Deno.env.get("SLACK_WEBHOOK_CANDIDATURE");
    if (slackWebhook) {
      sendSlackNotification({
        webhookUrl: slackWebhook,
        leadType: 'candidature',
        contactName: `${data.firstName} ${data.lastName}`,
        email: data.email,
        program: programLabel,
        details: data.niveau ? { 'Niveau': data.niveau } : undefined
      }).catch(err => console.error("Slack notification error:", err));
    }

    // Log email event in email_events table
    if (emailResponse.data?.id) {
      const { error: emailEventError } = await supabase.from("email_events").insert({
        contact_id: data.contactId,
        email_type: "candidature_confirmation",
        resend_email_id: emailResponse.data.id,
        recipient_email: data.email,
        subject: `Candidature reçue - ${programLabel} | WeiD Education`,
        status: "sent",
        program: data.program,
      });
      
      if (emailEventError) {
        console.error("Error logging email event:", emailEventError);
      }
    }

    // Log interaction in interactions table
    const { error: interactionError } = await supabase.from("interactions").insert({
      contact_id: data.contactId,
      interaction_type: "candidature",
      program: data.program,
      comments: `Candidature soumise pour ${programLabel}. Email de confirmation envoyé.`,
      submitted_at: new Date().toISOString(),
    });

    if (interactionError) {
      console.error("Error logging interaction:", interactionError);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        candidateEmailId: emailResponse.data?.id,
        adminEmailId: adminEmailResponse.data?.id 
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in send-candidature-confirmation:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
