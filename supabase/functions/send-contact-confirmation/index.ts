import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getEmailTemplate, replaceVariables } from "../_shared/email-templates.ts";
import { sendSlackNotification } from "../_shared/slack-notifications.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ContactConfirmationRequest {
  contactId: string;
  email: string;
  firstName: string;
  lastName: string;
  subject: string;
  message: string;
}

const subjectLabels: Record<string, string> = {
  'information': 'Demande d\'information générale',
  'prepa-ecg': 'Question sur Prépa ECG',
  'prepa-mpsi': 'Question sur Prépa MPSI',
  'school-talents': 'Question sur School Talents',
  'stages': 'Question sur les stages',
  'candidature': 'Question sur ma candidature',
  'autre': 'Autre',
};

// Fallback contact confirmation email content
const FALLBACK_CONTACT_CONTENT = `
<h2 style="color: #1a365d; margin: 0 0 20px 0; font-size: 22px;">
  Bonjour {{firstName}},
</h2>

<p style="color: #4a5568; line-height: 1.7; margin: 0 0 20px 0;">
  Nous avons bien reçu votre message et nous vous remercions de nous avoir contactés.
</p>

<div style="background-color: #f7fafc; border-radius: 12px; padding: 20px; margin: 25px 0;">
  <p style="color: #718096; margin: 0 0 10px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">
    Récapitulatif de votre message
  </p>
  <p style="color: #2d3748; margin: 0 0 8px 0;">
    <strong>Sujet :</strong> {{subjectLabel}}
  </p>
  <p style="color: #4a5568; margin: 0; line-height: 1.6; white-space: pre-wrap;">
    {{message}}
  </p>
</div>

<p style="color: #4a5568; line-height: 1.7; margin: 20px 0;">
  Notre équipe s'engage à vous répondre dans les <strong>48 heures</strong>. 
  En attendant, n'hésitez pas à consulter notre site pour plus d'informations sur nos formations.
</p>

<div style="text-align: center; margin: 30px 0;">
  <a href="https://weid.education" style="display: inline-block; background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color: #1a365d; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">
    Visiter notre site
  </a>
</div>
`;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: ContactConfirmationRequest = await req.json();
    console.log("Received contact confirmation request:", { ...data, message: data.message.substring(0, 50) + '...' });

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const subjectLabel = subjectLabels[data.subject] || data.subject;

    // Try to get template from database
    const dbTemplate = await getEmailTemplate(supabase, "Confirmation de contact");
    
    const variables = {
      firstName: data.firstName,
      lastName: data.lastName,
      subjectLabel: subjectLabel,
      message: data.message,
    };

    let emailContent: string;

    if (dbTemplate) {
      emailContent = replaceVariables(dbTemplate.html_content, variables);
    } else {
      emailContent = replaceVariables(FALLBACK_CONTACT_CONTENT, variables);
    }

    // Build full email HTML
    const userEmailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Confirmation de votre message</title>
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
                
                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px;">
                    ${emailContent}
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="background-color: #f7fafc; padding: 25px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                    <p style="color: #718096; margin: 0 0 10px 0; font-size: 14px;">
                      <strong>WeiD Education</strong>
                    </p>
                    <p style="color: #a0aec0; margin: 0; font-size: 12px;">
                      📧 contact@weid.education | 📞 +33 (0) 7 56 84 67 57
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

    // Send confirmation email to user
    console.log("Sending confirmation email to:", data.email);
    const emailResponse = await resend.emails.send({
      from: "WeiD <contact@weid.education>",
      to: [data.email],
      subject: "Nous avons bien reçu votre message - WeiD Education",
      html: userEmailHtml,
    });

    console.log("User email sent:", emailResponse);

    // Also send notification to admin
    const adminEmailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Nouveau message de contact</title>
      </head>
      <body style="margin: 0; padding: 20px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8f9fa;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.08);">
          <h2 style="color: #1a365d; margin: 0 0 20px 0;">📩 Nouveau message de contact</h2>
          
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #718096; width: 120px;">Nom</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #2d3748; font-weight: 500;">${data.firstName} ${data.lastName}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #718096;">Email</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #2d3748;">
                <a href="mailto:${data.email}" style="color: #3182ce;">${data.email}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #718096;">Sujet</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #2d3748;">${subjectLabel}</td>
            </tr>
          </table>
          
          <div style="background-color: #f7fafc; border-radius: 8px; padding: 20px;">
            <p style="color: #718096; margin: 0 0 10px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Message</p>
            <p style="color: #2d3748; margin: 0; line-height: 1.6; white-space: pre-wrap;">${data.message}</p>
          </div>
          
          <p style="color: #a0aec0; margin: 20px 0 0 0; font-size: 12px; text-align: center;">
            Cet email a été envoyé automatiquement depuis le formulaire de contact du site weid.education
          </p>
        </div>
      </body>
      </html>
    `;

    const adminEmailResponse = await resend.emails.send({
      from: "WeiD <contact@weid.education>",
      to: ["contact@weid.education"],
      reply_to: data.email,
      subject: `[Contact] ${subjectLabel} - ${data.firstName} ${data.lastName}`,
      html: adminEmailHtml,
    });

    console.log("Admin notification email sent:", adminEmailResponse);

    // Send Slack notification (best effort)
    const slackWebhook = Deno.env.get("SLACK_WEBHOOK_CONTACT");
    if (slackWebhook) {
      sendSlackNotification({
        webhookUrl: slackWebhook,
        leadType: 'contact',
        contactName: `${data.firstName} ${data.lastName}`,
        email: data.email,
        details: {
          'Sujet': subjectLabel,
          'Message': data.message.substring(0, 100) + (data.message.length > 100 ? '...' : '')
        }
      }).catch(err => console.error("Slack notification error:", err));
    }

    // Log email event
    let emailEventId: string | null = null;
    if (emailResponse.data?.id) {
      const { data: emailEvent } = await supabase.from("email_events").insert({
        contact_id: data.contactId,
        email_type: "contact_confirmation",
        resend_email_id: emailResponse.data.id,
        recipient_email: data.email,
        subject: "Nous avons bien reçu votre message - WeiD Education",
        status: "sent",
      }).select("id").single();
      
      emailEventId = emailEvent?.id || null;
    }

    // Start active workflow for contact trigger
    try {
      let activeWorkflow = null;
      
      const { data: specificWorkflow } = await supabase
        .from("email_workflows")
        .select("id")
        .eq("trigger_type", "contact")
        .eq("trigger_program", data.subject)
        .eq("is_active", true)
        .single();
      
      if (specificWorkflow) {
        activeWorkflow = specificWorkflow;
        console.log("Found specific workflow for subject:", data.subject);
      } else {
        const { data: genericWorkflow } = await supabase
          .from("email_workflows")
          .select("id")
          .eq("trigger_type", "contact")
          .is("trigger_program", null)
          .eq("is_active", true)
          .single();
        
        if (genericWorkflow) {
          activeWorkflow = genericWorkflow;
          console.log("Found generic contact workflow");
        }
      }

      if (activeWorkflow) {
        const { data: triggerNode } = await supabase
          .from("email_workflow_nodes")
          .select("id")
          .eq("workflow_id", activeWorkflow.id)
          .eq("node_type", "trigger")
          .single();

        if (triggerNode) {
          const { data: execution, error: execError } = await supabase
            .from("email_workflow_executions")
            .insert({
              workflow_id: activeWorkflow.id,
              contact_id: data.contactId,
              current_node_id: triggerNode.id,
              status: "running",
              context: {
                trigger_type: "contact",
                subject: data.subject,
                email_event_id: emailEventId,
                contact_email: data.email,
                contact_name: `${data.firstName} ${data.lastName}`,
                message_preview: data.message.substring(0, 100),
              },
            })
            .select("id")
            .single();

          if (execError) {
            console.error("Error creating workflow execution:", execError);
          } else if (execution) {
            console.log("Workflow execution created:", execution.id);
            
            const executeUrl = `${supabaseUrl}/functions/v1/execute-workflow-step`;
            fetch(executeUrl, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${supabaseServiceKey}`,
              },
              body: JSON.stringify({ execution_id: execution.id }),
            }).catch(err => console.error("Error calling execute-workflow-step:", err));
          }
        }
      }
    } catch (workflowError) {
      console.error("Error starting workflow:", workflowError);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        userEmailId: emailResponse.data?.id,
        adminEmailId: adminEmailResponse.data?.id 
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in send-contact-confirmation:", error);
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