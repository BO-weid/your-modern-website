import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.48.1";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { sendSlackNotification } from "../_shared/slack-notifications.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AssisterCoursRequest {
  civilite: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  classe: string;
  program: string;
  dates_souhaitees: string;
  commentaire?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  fbclid?: string;
}

// Validation et sanitization
function safeString(value: unknown, maxLength = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validate(body: unknown): { valid: true; data: AssisterCoursRequest } | { valid: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: "Corps de requête invalide" };
  }

  const data = body as Record<string, unknown>;

  const civilite = safeString(data.civilite, 10);
  const prenom = safeString(data.prenom, 100);
  const nom = safeString(data.nom, 100);
  const email = safeString(data.email, 255).toLowerCase();
  const telephone = safeString(data.telephone, 20);
  const classe = safeString(data.classe, 50);
  const program = safeString(data.program, 100);
  const dates_souhaitees = safeString(data.dates_souhaitees, 200);
  const commentaire = safeString(data.commentaire, 1000);

  if (!prenom || !nom) {
    return { valid: false, error: "Prénom et nom requis" };
  }
  if (!email || !validateEmail(email)) {
    return { valid: false, error: "Email valide requis" };
  }
  if (!program) {
    return { valid: false, error: "Programme requis" };
  }

  return {
    valid: true,
    data: {
      civilite,
      prenom,
      nom,
      email,
      telephone,
      classe,
      program,
      dates_souhaitees,
      commentaire,
      utm_source: safeString(data.utm_source, 100),
      utm_medium: safeString(data.utm_medium, 100),
      utm_campaign: safeString(data.utm_campaign, 100),
      utm_content: safeString(data.utm_content, 100),
      fbclid: safeString(data.fbclid, 100),
    }
  };
}

function getProgramLabel(program: string): string {
  const labels: Record<string, string> = {
    'prepa-ecg': 'WeiD Prépa ECG',
    'prepa-mpsi': 'WeiD Prépa MPSI',
    'school-talents': 'WeiD School Talents',
  };
  return labels[program] || program;
}

const handler = async (req: Request): Promise<Response> => {
  console.log("=== submit-assister-cours: Début du traitement ===");

  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (!resendApiKey) {
    console.error("RESEND_API_KEY not configured");
    return new Response(
      JSON.stringify({ success: false, error: "Configuration email manquante" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
  const resend = new Resend(resendApiKey);

  try {
    // Parse and validate request
    const body = await req.json();
    console.log("Corps de la requête reçu:", JSON.stringify(body, null, 2));

    const validation = validate(body);
    if (!validation.valid) {
      console.error("Validation échouée:", validation.error);
      return new Response(
        JSON.stringify({ success: false, error: validation.error }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = validation.data;
    console.log("Données validées:", data);

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Check if contact exists
    const { data: existingContact, error: findError } = await supabase
      .from("contacts")
      .select("id, first_name, last_name")
      .eq("email", data.email)
      .maybeSingle();

    if (findError) {
      console.error("Erreur recherche contact:", findError);
      throw findError;
    }

    let contactId: string;
    let isNewContact = false;

    if (existingContact) {
      // Update existing contact
      console.log("Contact existant trouvé:", existingContact.id);
      contactId = existingContact.id;

      const { error: updateError } = await supabase
        .from("contacts")
        .update({
          first_name: data.prenom,
          last_name: data.nom,
          civilite: data.civilite,
          phone: data.telephone,
          classe: data.classe,
          programs_interested: [data.program],
          utm_source: data.utm_source || undefined,
          utm_medium: data.utm_medium || undefined,
          utm_campaign: data.utm_campaign || undefined,
          utm_content: data.utm_content || undefined,
          fbclid: data.fbclid || undefined,
          updated_at: new Date().toISOString(),
        })
        .eq("id", contactId);

      if (updateError) {
        console.error("Erreur mise à jour contact:", updateError);
        throw updateError;
      }
      console.log("Contact mis à jour");
    } else {
      // Create new contact
      isNewContact = true;
      const { data: newContact, error: insertError } = await supabase
        .from("contacts")
        .insert({
          email: data.email,
          first_name: data.prenom,
          last_name: data.nom,
          civilite: data.civilite,
          phone: data.telephone,
          classe: data.classe,
          source: "assister_cours",
          status: "prevoir_cours",
          programs_interested: [data.program],
          utm_source: data.utm_source || null,
          utm_medium: data.utm_medium || null,
          utm_campaign: data.utm_campaign || null,
          utm_content: data.utm_content || null,
          fbclid: data.fbclid || null,
          first_interaction_at: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (insertError) {
        console.error("Erreur création contact:", insertError);
        throw insertError;
      }

      contactId = newContact.id;
      console.log("Nouveau contact créé:", contactId);
    }

    // Create interaction
    const { data: interaction, error: interactionError } = await supabase
      .from("interactions")
      .insert({
        contact_id: contactId,
        interaction_type: "assister_cours",
        program: data.program,
        comments: data.dates_souhaitees 
          ? `Dates souhaitées: ${data.dates_souhaitees}${data.commentaire ? `\n\nCommentaire: ${data.commentaire}` : ''}`
          : data.commentaire || null,
        submitted_at: new Date().toISOString(),
        utm_source: data.utm_source || null,
        utm_medium: data.utm_medium || null,
        utm_campaign: data.utm_campaign || null,
        utm_content: data.utm_content || null,
        fbclid: data.fbclid || null,
      })
      .select("id")
      .single();

    if (interactionError) {
      console.error("Erreur création interaction:", interactionError);
      throw interactionError;
    }
    console.log("Interaction créée:", interaction.id);

    // Send Slack notification
    const programLabel = getProgramLabel(data.program);
    console.log("Envoi notification Slack...");
    
    await sendSlackNotification({
      leadType: 'assister_cours',
      contactName: `${data.civilite ? data.civilite + ' ' : ''}${data.prenom} ${data.nom}`,
      email: data.email,
      program: data.program,
      details: {
        'Téléphone': data.telephone,
        'Classe': data.classe,
        'Dates souhaitées': data.dates_souhaitees,
        'Commentaire': data.commentaire || '',
        'Contact': isNewContact ? '🆕 Nouveau' : '🔄 Existant',
      },
    });
    console.log("Notification Slack envoyée");

    // Send confirmation email
    try {
      console.log("Envoi email de confirmation...");
      const emailResponse = await resend.emails.send({
        from: "WeiD <contact@weid.education>",
        to: [data.email],
        subject: `Votre demande d'assister à un cours - ${programLabel}`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #ffffff;">
              <div style="text-align: center; padding: 20px 0; border-bottom: 2px solid #1a365d;">
                <h1 style="color: #1a365d; margin: 0;">WeiD</h1>
              </div>
              
              <div style="padding: 30px 20px;">
                <h2 style="color: #1a365d; margin-bottom: 20px;">
                  ${data.civilite ? data.civilite + ' ' : ''}${data.prenom}, merci pour votre demande !
                </h2>
                
                <p style="margin-bottom: 20px;">
                  Nous avons bien reçu votre demande d'assister à un cours de notre formation <strong>${programLabel}</strong>.
                </p>
                
                ${data.dates_souhaitees ? `
                <p style="margin-bottom: 20px;">
                  <strong>Dates souhaitées :</strong> ${data.dates_souhaitees}
                </p>
                ` : ''}
                
                <p style="margin-bottom: 20px;">
                  Notre équipe pédagogique va prendre contact avec vous très prochainement pour organiser votre venue.
                </p>
                
                <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                  <h3 style="color: #1a365d; margin-top: 0;">Ce que vous pouvez attendre :</h3>
                  <ul style="padding-left: 20px;">
                    <li>Une immersion authentique dans nos cours</li>
                    <li>L'opportunité de rencontrer nos professeurs</li>
                    <li>Un échange avec les élèves actuels</li>
                    <li>La découverte de notre pédagogie</li>
                  </ul>
                </div>
                
                <p style="margin-bottom: 10px;">
                  Si vous avez des questions, n'hésitez pas à nous contacter :
                </p>
                <ul style="list-style: none; padding: 0;">
                  <li style="margin-bottom: 8px;">📧 <a href="mailto:contact@weid.education" style="color: #1a365d;">contact@weid.education</a></li>
                  <li style="margin-bottom: 8px;">📞 01 84 88 32 69</li>
                </ul>
              </div>
              
              <div style="background-color: #1a365d; color: white; padding: 20px; text-align: center; border-radius: 0 0 8px 8px;">
                <p style="margin: 0;">L'équipe WeiD</p>
                <p style="margin: 10px 0 0 0; font-size: 14px; opacity: 0.8;">Votre réussite, notre engagement</p>
              </div>
            </div>
          </body>
          </html>
        `,
      });

      console.log("Email envoyé:", emailResponse);

      // Log email event
      await supabase.from("email_events").insert({
        contact_id: contactId,
        email_type: "assister_cours_confirmation",
        program: data.program,
        recipient_email: data.email,
        resend_email_id: emailResponse.data?.id,
        status: "sent",
        sent_at: new Date().toISOString(),
        subject: `Votre demande d'assister à un cours - ${programLabel}`,
      });
    } catch (emailError) {
      console.error("Erreur envoi email:", emailError);
      // Don't fail the whole request if email fails
    }

    console.log("=== submit-assister-cours: Traitement terminé avec succès ===");

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Demande enregistrée avec succès",
        contactId,
        interactionId: interaction.id,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Erreur submit-assister-cours:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : "Erreur serveur" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
