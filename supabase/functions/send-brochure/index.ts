import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Mapping programme -> fichier brochure
const BROCHURE_MAP: Record<string, { filename: string; displayName: string; emailType?: string }> = {
  "prepa-ecg": { filename: "brochure-prepa-ecg.pdf", displayName: "Prépa ECG" },
  "school-talents": { filename: "brochure-school-talents.pdf", displayName: "School of Talents" },
  "prepa-scientifique": { filename: "brochure-prepa-scientifique.pdf", displayName: "Prépa Scientifique" },
  "programme-officiel-mpsi": { filename: "programme-officiel-mpsi.pdf", displayName: "Programme Officiel MPSI", emailType: "programme-officiel" },
  "programme-officiel-ecg": { filename: "programme-officiel-ecg.pdf", displayName: "Programme Officiel ECG", emailType: "programme-officiel" },
};

interface BrochureRequest {
  civilite?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  program: string;
  profil?: string;
  classe?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  fbclid?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const raw: any = await req.json();
    // Accept both camelCase (frontend) and snake_case (edge) payloads
    const data: BrochureRequest & { firstName?: string; lastName?: string } = {
      ...raw,
      first_name: raw.first_name ?? raw.firstName,
      last_name: raw.last_name ?? raw.lastName,
    };

    console.log("Received brochure request:", { ...data, email: "***" });

    // Validation
    if (!data.email || !data.first_name || !data.last_name || !data.program) {
      console.error("Missing required fields");
      return new Response(
        JSON.stringify({ error: "Champs obligatoires manquants: email, first_name/firstName, last_name/lastName, program" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      console.error("Invalid email format:", data.email);
      return new Response(
        JSON.stringify({ error: "Format d'email invalide" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate program
    const brochureInfo = BROCHURE_MAP[data.program];
    if (!brochureInfo) {
      console.error("Invalid program:", data.program);
      return new Response(
        JSON.stringify({ error: `Programme non reconnu: ${data.program}. Valeurs acceptées: ${Object.keys(BROCHURE_MAP).join(", ")}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Deduplicate contact by email
    const { data: existingContact } = await supabase
      .from("contacts")
      .select("id")
      .eq("email", data.email.toLowerCase().trim())
      .single();

    let contactId: string;

    if (existingContact) {
      // Update existing contact
      console.log("Updating existing contact:", existingContact.id);
      const { error: updateError } = await supabase
        .from("contacts")
        .update({
          civilite: data.civilite || undefined,
          first_name: data.first_name.trim(),
          last_name: data.last_name.trim(),
          phone: data.phone || undefined,
          profil: data.profil || undefined,
          classe: data.classe || undefined,
          utm_source: data.utm_source || undefined,
          utm_medium: data.utm_medium || undefined,
          utm_campaign: data.utm_campaign || undefined,
          utm_content: data.utm_content || undefined,
          fbclid: data.fbclid || undefined,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingContact.id);

      if (updateError) {
        console.error("Error updating contact:", updateError);
      }
      contactId = existingContact.id;
    } else {
      // Create new contact
      console.log("Creating new contact for:", data.email);
      const { data: newContact, error: insertError } = await supabase
        .from("contacts")
        .insert({
          civilite: data.civilite || null,
          first_name: data.first_name.trim(),
          last_name: data.last_name.trim(),
          email: data.email.toLowerCase().trim(),
          phone: data.phone || null,
          profil: data.profil || null,
          classe: data.classe || null,
          source: "brochure",
          status: "new",
          utm_source: data.utm_source || null,
          utm_medium: data.utm_medium || null,
          utm_campaign: data.utm_campaign || null,
          utm_content: data.utm_content || null,
          fbclid: data.fbclid || null,
          first_interaction_at: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (insertError || !newContact) {
        console.error("Error creating contact:", insertError);
        return new Response(
          JSON.stringify({ error: "Erreur lors de la création du contact" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      contactId = newContact.id;
    }

    // Create interaction
    console.log("Creating brochure interaction for contact:", contactId);
    const { error: interactionError } = await supabase
      .from("interactions")
      .insert({
        contact_id: contactId,
        interaction_type: "brochure",
        program: data.program,
        form_source: "website",
        utm_source: data.utm_source || null,
        utm_medium: data.utm_medium || null,
        utm_campaign: data.utm_campaign || null,
        utm_content: data.utm_content || null,
        fbclid: data.fbclid || null,
        submitted_at: new Date().toISOString(),
      });

    if (interactionError) {
      console.error("Error creating interaction:", interactionError);
    }

    // Fetch brochure PDF from storage
    console.log("Fetching brochure:", brochureInfo.filename);
    const { data: fileData, error: fileError } = await supabase
      .storage
      .from("brochures")
      .download(brochureInfo.filename);

    if (fileError || !fileData) {
      console.error("Error fetching brochure PDF:", fileError);
      return new Response(
        JSON.stringify({ error: `Brochure non trouvée: ${brochureInfo.filename}. Veuillez contacter l'administrateur.` }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Convert blob to base64 (chunked to avoid call stack overflow on large files)
    const arrayBuffer = await fileData.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    let binary = "";
    const chunkSize = 0x8000; // 32KB
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const chunk = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode(...chunk);
    }
    const base64Content = btoa(binary);

    // Determine email content based on type
    const isProgrammeOfficiel = brochureInfo.emailType === "programme-officiel";
    const emailSubject = isProgrammeOfficiel 
      ? `Votre Programme Officiel MPSI - WeiD` 
      : `Votre brochure WeiD - ${brochureInfo.displayName}`;

    const emailContent = isProgrammeOfficiel
      ? `
        <div class="content">
          <p>Merci de l'intérêt que vous portez à la <strong>prépa MPSI de WeiD</strong>.</p>
          <p>Vous trouverez en pièce jointe le <strong>programme officiel MPSI</strong> tel que défini par le Ministère de l'Enseignement Supérieur.</p>
          <p>Ce document vous permettra de découvrir :</p>
          <ul>
            <li>Le programme complet de mathématiques, physique et chimie</li>
            <li>Les objectifs pédagogiques de chaque discipline</li>
            <li>L'organisation des enseignements sur les 2 années</li>
            <li>Les compétences visées pour les concours</li>
          </ul>
        </div>
        <div class="cta">
          <a href="https://weid.one/formations/prepa-mpsi" class="button">Découvrir notre prépa MPSI</a>
        </div>
        <p>Chez WeiD, nous allons au-delà du programme officiel en proposant <strong>+1h de langues et de français</strong> par semaine, des <strong>classes de 24 étudiants maximum</strong> et un accompagnement personnalisé.</p>
      `
      : `
        <div class="content">
          <p>Merci de l'intérêt que vous portez à <strong>WeiD</strong> et à notre programme <strong>${brochureInfo.displayName}</strong>.</p>
          <p>Vous trouverez en pièce jointe notre brochure qui vous permettra de découvrir :</p>
          <ul>
            <li>Notre pédagogie unique et personnalisée</li>
            <li>Nos résultats exceptionnels aux concours</li>
            <li>L'environnement d'études privilégié de notre campus</li>
            <li>Les témoignages de nos anciens élèves</li>
          </ul>
        </div>
        <div class="cta">
          <a href="https://weid.one/contact" class="button">Nous contacter</a>
        </div>
        <p>N'hésitez pas à nous contacter pour toute question ou pour planifier une visite de notre campus.</p>
      `;

    // Send email with brochure
    console.log("Sending email to:", data.email);
    const emailResponse = await resend.emails.send({
      from: "WeiD <contact@weid.education>",
      to: [data.email],
      subject: emailSubject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .logo { font-size: 28px; font-weight: bold; color: #1a1a1a; }
            h1 { color: #1a1a1a; font-size: 24px; margin-bottom: 20px; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 8px; margin-bottom: 30px; }
            .cta { text-align: center; margin: 30px 0; }
            .button { background: #c9a227; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block; }
            .footer { text-align: center; color: #666; font-size: 14px; margin-top: 40px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">WeiD</div>
            </div>
            <h1>Bonjour ${data.civilite || ""} ${data.first_name},</h1>
            ${emailContent}
            <p>À très bientôt,</p>
            <p><strong>L'équipe WeiD</strong></p>
            <div class="footer">
              <p>WeiD - L'excellence par l'accompagnement</p>
              <p>67 avenue Raymond Poincaré, 75017 Paris</p>
              <p><a href="mailto:contact@weid.one" style="color: #c9a227;">contact@weid.one</a></p>
            </div>
          </div>
        </body>
        </html>
      `,
      attachments: [
        {
          filename: brochureInfo.filename,
          content: base64Content,
        },
      ],
    });

    console.log("Email sent successfully:", emailResponse);

    // Record email event
    const { data: emailEvent, error: emailEventError } = await supabase
      .from("email_events")
      .insert({
        contact_id: contactId,
        email_type: "brochure",
        program: data.program,
        subject: `Votre brochure WeiD - ${brochureInfo.displayName}`,
        recipient_email: data.email,
        resend_email_id: emailResponse.data?.id || null,
        status: "sent",
        sent_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (emailEventError) {
      console.error("Error recording email event:", emailEventError);
    }

    // Start active workflow for brochure trigger (granular matching)
    try {
      // First try to find a workflow matching the specific program
      let activeWorkflow = null;
      
      const { data: specificWorkflow } = await supabase
        .from("email_workflows")
        .select("id")
        .eq("trigger_type", "brochure")
        .eq("trigger_program", data.program)
        .eq("is_active", true)
        .single();
      
      if (specificWorkflow) {
        activeWorkflow = specificWorkflow;
        console.log("Found specific workflow for program:", data.program);
      } else {
        // Fallback to generic brochure workflow (no specific program)
        const { data: genericWorkflow } = await supabase
          .from("email_workflows")
          .select("id")
          .eq("trigger_type", "brochure")
          .is("trigger_program", null)
          .eq("is_active", true)
          .single();
        
        if (genericWorkflow) {
          activeWorkflow = genericWorkflow;
          console.log("Found generic brochure workflow");
        }
      }

      if (activeWorkflow) {
        // Get the first node (trigger node)
        const { data: triggerNode } = await supabase
          .from("email_workflow_nodes")
          .select("id")
          .eq("workflow_id", activeWorkflow.id)
          .eq("node_type", "trigger")
          .single();

        if (triggerNode) {
          // Create workflow execution
          const { data: execution, error: execError } = await supabase
            .from("email_workflow_executions")
            .insert({
              workflow_id: activeWorkflow.id,
              contact_id: contactId,
              current_node_id: triggerNode.id,
              status: "running",
              context: {
                trigger_type: "brochure",
                program: data.program,
                email_event_id: emailEvent?.id || null,
                contact_email: data.email,
                contact_name: `${data.first_name} ${data.last_name}`,
              },
            })
            .select("id")
            .single();

          if (execError) {
            console.error("Error creating workflow execution:", execError);
          } else if (execution) {
            console.log("Workflow execution created:", execution.id);
            
            // Call execute-workflow-step to start the workflow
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
      // Don't fail the request if workflow fails
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Brochure envoyée avec succès",
        contact_id: contactId,
        email_id: emailResponse.data?.id 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error in send-brochure function:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Erreur interne du serveur" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
