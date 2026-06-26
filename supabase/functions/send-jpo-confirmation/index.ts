import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { getEmailTemplate, replaceVariables } from "../_shared/email-templates.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface JpoConfirmationRequest {
  civilite: string;
  prenom: string;
  nom: string;
  email: string;
  date_jpo: string;
  programme: string;
  nombre_personnes: string;
  contact_id?: string;
}

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  };
  return date.toLocaleDateString('fr-FR', options);
};

const getProgramLabel = (programme: string): string => {
  const labels: Record<string, string> = {
    'prepa-ecg': 'Prépa ECG',
    'prepa-mpsi': 'Prépa MPSI',
    'school-talents': 'School Talents',
    'tous': 'Tous les programmes',
  };
  return labels[programme] || programme;
};

// Fallback JPO email template
const FALLBACK_JPO_CONTENT = `
<h2 style="color: #1a1a2e; font-size: 24px; margin: 0 0 20px 0;">
  {{civilite}} {{firstName}} {{lastName}},
</h2>

<p style="color: #333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
  Nous avons bien reçu votre inscription à notre <strong>Journée Portes Ouvertes</strong>.
</p>

<div style="background-color: #1a1a2e; border-radius: 8px; padding: 24px; margin: 30px 0;">
  <h3 style="color: #b8860b; font-size: 14px; letter-spacing: 1px; margin: 0 0 16px 0; text-transform: uppercase;">🗓 Votre rendez-vous</h3>
  <table style="width: 100%; border-collapse: collapse;">
    <tr>
      <td style="padding: 10px 0; color: #ffffff; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.1);">Date</td>
      <td style="padding: 10px 0; color: #b8860b; font-size: 14px; font-weight: bold; text-align: right; border-bottom: 1px solid rgba(255,255,255,0.1);">{{eventDate}}</td>
    </tr>
    <tr>
      <td style="padding: 10px 0; color: #ffffff; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.1);">Horaire</td>
      <td style="padding: 10px 0; color: #b8860b; font-size: 14px; font-weight: bold; text-align: right; border-bottom: 1px solid rgba(255,255,255,0.1);">14h30 - 17h00</td>
    </tr>
    <tr>
      <td style="padding: 10px 0; color: #ffffff; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.1);">Programme</td>
      <td style="padding: 10px 0; color: #b8860b; font-size: 14px; font-weight: bold; text-align: right; border-bottom: 1px solid rgba(255,255,255,0.1);">{{program}}</td>
    </tr>
    <tr>
      <td style="padding: 10px 0; color: #ffffff; font-size: 14px;">Personnes</td>
      <td style="padding: 10px 0; color: #b8860b; font-size: 14px; font-weight: bold; text-align: right;">{{nombrePersonnes}}</td>
    </tr>
  </table>
</div>

<div style="background-color: #f8f7f4; border-left: 4px solid #b8860b; border-radius: 4px; padding: 20px; margin: 30px 0;">
  <h3 style="color: #b8860b; font-size: 14px; letter-spacing: 1px; margin: 0 0 12px 0; text-transform: uppercase;">📍 Lieu de l'événement</h3>
  <p style="color: #1a1a2e; font-size: 14px; line-height: 1.6; margin: 0;">
    <strong>WeiD</strong><br>
    67 avenue Raymond Poincaré, 75016 Paris
  </p>
</div>

<p style="color: #333; font-size: 16px; line-height: 1.6; margin: 20px 0;">
  Lors de cette journée, vous pourrez :
</p>
<ul style="color: #333; font-size: 15px; line-height: 1.8; margin: 0; padding-left: 20px;">
  <li>Découvrir notre campus exceptionnel</li>
  <li>Rencontrer nos professeurs et nos équipes</li>
  <li>Échanger avec nos étudiants actuels</li>
  <li>Assister à une présentation de nos formations</li>
</ul>

<p style="color: #333; font-size: 16px; line-height: 1.6; margin: 30px 0 0 0;">
  Nous avons hâte de vous accueillir !
</p>
`;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: JpoConfirmationRequest = await req.json();
    
    console.log("Sending JPO confirmation email to:", data.email);

    const formattedDate = formatDate(data.date_jpo);
    const programLabel = getProgramLabel(data.programme);
    
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Try to get template from database
    const dbTemplate = await getEmailTemplate(supabase, "Confirmation JPO");
    
    const variables = {
      firstName: data.prenom,
      lastName: data.nom,
      civilite: data.civilite,
      eventDate: formattedDate,
      program: programLabel,
      nombrePersonnes: data.nombre_personnes,
    };

    let subject: string;
    let emailContent: string;

    if (dbTemplate) {
      subject = replaceVariables(dbTemplate.subject, variables);
      emailContent = replaceVariables(dbTemplate.html_content, variables);
    } else {
      subject = `Confirmation d'inscription - Journée Portes Ouvertes du ${formattedDate}`;
      emailContent = replaceVariables(FALLBACK_JPO_CONTENT, variables);
    }

    // Build full email HTML
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: 'Georgia', serif; background-color: #f8f7f4; margin: 0; padding: 0;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <!-- Header -->
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="color: #1a1a2e; font-size: 28px; margin: 0;">WeiD</h1>
          </div>
          
          <!-- Main Content -->
          <div style="background-color: #ffffff; border-radius: 12px; padding: 40px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
            ${emailContent}
          </div>
          
          <!-- Footer -->
          <div style="text-align: center; margin-top: 40px; padding: 20px;">
            <p style="color: #666; font-size: 14px; margin: 0;">
              Des questions ? Contactez-nous à<br>
              <a href="mailto:contact@weid.one" style="color: #b8860b; text-decoration: none;">contact@weid.one</a>
            </p>
            <p style="color: #999; font-size: 12px; margin: 20px 0 0 0;">
              © ${new Date().getFullYear()} WeiD<br>
              67 avenue Raymond Poincaré, 75016 Paris
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const emailResponse = await resend.emails.send({
      from: "WeiD <contact@weid.education>",
      to: [data.email],
      subject: subject,
      html: emailHtml,
    });

    console.log("Email sent successfully:", emailResponse);

    let emailEventId: string | null = null;

    // Log email event for tracking
    if (data.contact_id) {
      try {
        const { data: emailEvent, error: emailEventError } = await supabase
          .from("email_events")
          .insert({
            contact_id: data.contact_id,
            email_type: "jpo",
            program: data.programme,
            subject: subject,
            recipient_email: data.email,
            resend_email_id: emailResponse.data?.id || null,
            status: "sent",
            sent_at: new Date().toISOString(),
          })
          .select("id")
          .single();

        if (emailEventError) {
          console.error("Error recording email event:", emailEventError);
        } else {
          console.log("Email event recorded for tracking");
          emailEventId = emailEvent?.id || null;
        }
      } catch (trackingError) {
        console.error("Error in email tracking:", trackingError);
      }

      // Start active workflow for JPO trigger (générique "jpo") + workflows ciblant cette JPO précise ("jpo_date")
      try {
        // Récupère l'id de la jpo_dates qui correspond à la date soumise
        const { data: jpoDateRow } = await supabase
          .from("jpo_dates")
          .select("id")
          .eq("date_evenement", data.date_jpo)
          .eq("event_type", "jpo")
          .eq("is_active", true)
          .maybeSingle();

        const { data: matchingWorkflows } = await supabase
          .from("email_workflows")
          .select("id, trigger_type, trigger_jpo_date_id")
          .eq("is_active", true)
          .or(`trigger_type.eq.jpo,and(trigger_type.eq.jpo_date,trigger_jpo_date_id.eq.${jpoDateRow?.id ?? "00000000-0000-0000-0000-000000000000"})`);

        for (const activeWorkflow of matchingWorkflows || []) {
          const { data: triggerNode } = await supabase
            .from("email_workflow_nodes")
            .select("id")
            .eq("workflow_id", activeWorkflow.id)
            .eq("node_type", "trigger")
            .single();

          if (!triggerNode) continue;

          const { data: execution, error: execError } = await supabase
            .from("email_workflow_executions")
            .insert({
              workflow_id: activeWorkflow.id,
              contact_id: data.contact_id,
              current_node_id: triggerNode.id,
              status: "running",
              context: {
                trigger_type: activeWorkflow.trigger_type,
                program: data.programme,
                email_event_id: emailEventId,
                contact_email: data.email,
                contact_name: `${data.prenom} ${data.nom}`,
                jpo_date: data.date_jpo,
              },
            })
            .select("id")
            .single();

          if (execError) {
            console.error("Error creating workflow execution:", execError);
            continue;
          }
          if (execution) {
            console.log("Workflow execution created:", execution.id, "for workflow", activeWorkflow.id);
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
      } catch (workflowError) {
        console.error("Error starting workflow:", workflowError);
      }
    }

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-jpo-confirmation function:", error);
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