import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.48.1";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { sendSlackNotification } from "../_shared/slack-notifications.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
const resendApiKey = Deno.env.get("RESEND_API_KEY") as string;

const supabase = createClient(supabaseUrl, serviceRoleKey);
const resend = new Resend(resendApiKey);

interface JpoRegistrationRequest {
  civilite: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  programme: string;
  date_jpo: string;
  nombre_personnes: string;
  classe?: string;
  // Permet de différencier une JPO d'une réunion d'information (utilisé pour l'email + CRM)
  event_type?: "portes-ouvertes" | "reunion_info";
  // Ex: "14h30 - 17h00" ou "18h30 - 19h30"
  event_time?: string;
  source?: string;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  fbclid?: string | null;
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const safeString = (v: unknown) => (typeof v === "string" ? v.trim() : "");

const validate = (payload: any): { ok: true; data: JpoRegistrationRequest } | { ok: false; error: string } => {
  const civilite = safeString(payload?.civilite);
  const prenom = safeString(payload?.prenom);
  const nom = safeString(payload?.nom);
  const email = safeString(payload?.email).toLowerCase();
  const telephone = safeString(payload?.telephone);
  const programme = safeString(payload?.programme);
  const date_jpo = safeString(payload?.date_jpo);
  const nombre_personnes = safeString(payload?.nombre_personnes) || "1";
  const source = payload?.source ? safeString(payload.source) : undefined;
  const classe = payload?.classe ? safeString(payload.classe) : undefined;

  const event_type_raw = safeString(payload?.event_type);
  const event_type = (event_type_raw === "reunion_info" ? "reunion_info" : "portes-ouvertes") as
    | "portes-ouvertes"
    | "reunion_info";
  const event_time = payload?.event_time ? safeString(payload.event_time) : undefined;

  if (!civilite) return { ok: false, error: "Civilité requise" };
  if (prenom.length < 2 || prenom.length > 50) return { ok: false, error: "Prénom invalide" };
  if (nom.length < 2 || nom.length > 50) return { ok: false, error: "Nom invalide" };
  if (!emailRegex.test(email) || email.length > 255) return { ok: false, error: "Email invalide" };
  if (telephone.length < 10 || telephone.length > 20) return { ok: false, error: "Téléphone invalide" };
  if (!programme) return { ok: false, error: "Programme requis" };
  if (!date_jpo) return { ok: false, error: "Date requise" };

  return {
    ok: true,
    data: {
      civilite,
      prenom,
      nom,
      email,
      telephone,
      programme,
      date_jpo,
      nombre_personnes,
      classe: classe || undefined,
      event_type,
      event_time,
      source,
      utm_source: payload?.utm_source ?? null,
      utm_medium: payload?.utm_medium ?? null,
      utm_campaign: payload?.utm_campaign ?? null,
      utm_content: payload?.utm_content ?? null,
      fbclid: payload?.fbclid ?? null,
    },
  };
};

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  };
  return date.toLocaleDateString("fr-FR", options);
};

const getProgramLabel = (programme: string): string => {
  const labels: Record<string, string> = {
    "prepa-ecg": "Prépa ECG",
    "prepa-mpsi": "Prépa MPSI",
    "school-talents": "School Talents",
    "tous": "Tous les programmes",
  };
  return labels[programme] || programme;
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const raw = await req.json();
    const parsed = validate(raw);
    if (!parsed.ok) {
      return new Response(JSON.stringify({ error: parsed.error }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const data = parsed.data;

    // 1) Find or create contact - use limit(1) to handle duplicate emails
    const { data: existingContacts, error: existingErr } = await supabase
      .from("contacts")
      .select("id")
      .eq("email", data.email)
      .order("created_at", { ascending: true })
      .limit(1);

    if (existingErr) throw existingErr;
    
    const existingContact = existingContacts && existingContacts.length > 0 ? existingContacts[0] : null;

    let contactId: string;

    if (existingContact?.id) {
      contactId = existingContact.id;
      const { error: updateErr } = await supabase
        .from("contacts")
        .update({
          first_name: data.prenom,
          last_name: data.nom,
          phone: data.telephone,
          civilite: data.civilite,
          programs_interested: [data.programme],
          ...(data.classe ? { classe: data.classe } : {}),
        })
        .eq("id", contactId);
      if (updateErr) throw updateErr;
    } else {
      const { data: newContact, error: insertErr } = await supabase
        .from("contacts")
        .insert({
          first_name: data.prenom,
          last_name: data.nom,
          email: data.email,
          phone: data.telephone,
          civilite: data.civilite,
          programs_interested: [data.programme],
          ...(data.classe ? { classe: data.classe } : {}),
          source: "jpo",
          utm_source: data.utm_source,
          utm_medium: data.utm_medium,
          utm_campaign: data.utm_campaign,
          utm_content: data.utm_content,
          fbclid: data.fbclid,
        })
        .select("id")
        .single();

      if (insertErr) throw insertErr;
      contactId = newContact.id;
    }

    // 2) Create interaction
    const interactionEventType = data.event_type === "reunion_info" ? "reunion_info" : "portes-ouvertes";

    const { error: interactionErr } = await supabase
      .from("interactions")
      .insert({
        contact_id: contactId,
        interaction_type: "jpo",
        event_type: interactionEventType,
        event_date: data.date_jpo,
        program: data.programme,
        form_source: interactionEventType,
        comments: `Nombre de personnes: ${data.nombre_personnes}${data.classe ? ` | Niveau: ${data.classe}` : ''}`,
        needs_expressed: data.source ? `Source: ${data.source}` : null,
        student_level: data.classe || null,
        utm_source: data.utm_source,
        utm_medium: data.utm_medium,
        utm_campaign: data.utm_campaign,
        utm_content: data.utm_content,
        fbclid: data.fbclid,
      });

    if (interactionErr) throw interactionErr;

    // 3) Send confirmation email (best effort) and log for tracking
    let emailId: string | null = null;
    try {
      const formattedDate = formatDate(data.date_jpo);
      const programLabel = getProgramLabel(data.programme);
      const isReunion = data.event_type === "reunion_info";
      const eventLabel = isReunion ? "Réunion d'information" : "Journée Portes Ouvertes";
      const horaire = data.event_time || (isReunion ? "18h30 - 19h30" : "14h30 - 17h00");

      const subject = `Confirmation d'inscription - ${eventLabel} du ${formattedDate}`;

      const introText = isReunion
        ? `Nous avons bien reçu votre inscription à notre <strong>réunion d'information</strong>.<br/>
           Un <strong>lien de connexion</strong> vous sera communiqué <strong>avant le début de la réunion</strong>.`
        : `Nous avons bien reçu votre inscription à notre <strong>Journée Portes Ouvertes</strong>.<br/>
           Nous avons hâte de vous accueillir !`;

      const programmeTitle = isReunion ? "Au programme de cette réunion :" : "Au programme de cette journée :";

      const locationHtml = isReunion
        ? `
          <div style="background-color: #f8f7f4; border-radius: 12px; padding: 24px; margin: 32px 0; border-left: 4px solid #d4a853;">
            <h3 style="color: #1a1a2e; font-size: 14px; margin: 0 0 12px 0; letter-spacing: 1px; text-transform: uppercase;">📍 Lieu de l'événement</h3>
            <p style="color: #1a1a2e; font-size: 16px; margin: 0; font-weight: bold;">Format hybride</p>
            <p style="color: #666; font-size: 14px; margin: 6px 0 0 0;">Présentiel : WeiD, 67 avenue Raymond Poincaré, 75016 Paris</p>
            <p style="color: #666; font-size: 14px; margin: 6px 0 0 0;"><strong>En ligne :</strong> un <strong>lien de connexion</strong> vous sera envoyé <strong>avant le début de la réunion</strong>.</p>
          </div>
        `
        : `
          <div style="background-color: #f8f7f4; border-radius: 12px; padding: 24px; margin: 32px 0; border-left: 4px solid #d4a853;">
            <h3 style="color: #1a1a2e; font-size: 14px; margin: 0 0 12px 0; letter-spacing: 1px; text-transform: uppercase;">📍 Lieu de l'événement</h3>
            <p style="color: #1a1a2e; font-size: 16px; margin: 0; font-weight: bold;">WeiD</p>
            <p style="color: #666; font-size: 14px; margin: 4px 0 0 0;">67 avenue Raymond Poincaré, 75016 Paris</p>
          </div>
        `;

      const bulletItems = isReunion
        ? `
          <li>Présentation de WeiD et de nos formations</li>
          <li>Questions / réponses</li>
          <li>Informations pratiques (candidature, rythme, campus)</li>
        `
        : `
          <li>Visite guidée de notre campus d'exception</li>
          <li>Rencontre avec nos professeurs</li>
          <li>Échanges avec nos étudiants actuels</li>
          <li>Présentation de nos formations</li>
        `;

      const emailResponse = await resend.emails.send({
        from: "WeiD <contact@weid.education>",
        to: [data.email],
        subject: subject,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="margin: 0; padding: 0; font-family: 'Georgia', 'Times New Roman', serif; background-color: #f8f7f4;">
            <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
              
              <!-- Header with Logo -->
              <div style="text-align: center; margin-bottom: 40px;">
                <div style="display: inline-block; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); padding: 24px 48px; border-radius: 12px;">
                  <h1 style="color: #d4a853; font-size: 32px; margin: 0; font-family: 'Georgia', serif; font-weight: normal; letter-spacing: 2px;">WeiD</h1>
                  <p style="color: #ffffff; font-size: 11px; margin: 8px 0 0 0; letter-spacing: 3px; text-transform: uppercase;">Groupe d'enseignement supérieur</p>
                </div>
              </div>
              
              <!-- Main Content Card -->
              <div style="background-color: #ffffff; border-radius: 16px; padding: 48px 40px; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                
                <!-- Success Badge -->
                <div style="text-align: center; margin-bottom: 32px;">
                  <div style="display: inline-block; background-color: #e8f5e9; color: #2e7d32; padding: 8px 20px; border-radius: 50px; font-size: 14px; font-weight: bold;">
                    ✓ Inscription confirmée
                  </div>
                </div>
                
                <h2 style="color: #1a1a2e; font-size: 24px; margin: 0 0 24px 0; font-family: 'Georgia', serif; font-weight: normal; text-align: center;">
                  Bonjour ${data.civilite} ${data.prenom} ${data.nom},
                </h2>
                
                <p style="color: #444; font-size: 16px; line-height: 1.7; margin: 0 0 32px 0; text-align: center;">
                  ${introText}
                </p>
                
                <!-- Event Details Box -->
                <div style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 12px; padding: 32px; margin: 32px 0;">
                  <h3 style="color: #d4a853; font-size: 14px; margin: 0 0 20px 0; letter-spacing: 2px; text-transform: uppercase;">📅 Votre rendez-vous</h3>
                  
                  <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                      <td style="padding: 12px 0; color: rgba(255,255,255,0.92) !important; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.12);">Date</td>
                      <td style="padding: 12px 0; color: #ffffff !important; font-size: 15px; font-weight: bold; text-align: right; border-bottom: 1px solid rgba(255,255,255,0.12);">${formattedDate}</td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 0; color: rgba(255,255,255,0.92) !important; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.12);">Horaire</td>
                      <td style="padding: 12px 0; color: #ffffff !important; font-size: 15px; font-weight: bold; text-align: right; border-bottom: 1px solid rgba(255,255,255,0.12);">${horaire}</td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 0; color: rgba(255,255,255,0.92) !important; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.12);">Programme</td>
                      <td style="padding: 12px 0; color: #ffffff !important; font-size: 15px; font-weight: bold; text-align: right; border-bottom: 1px solid rgba(255,255,255,0.12);">${programLabel}</td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 0; color: rgba(255,255,255,0.92) !important; font-size: 14px;">Personnes</td>
                      <td style="padding: 12px 0; color: #ffffff !important; font-size: 15px; font-weight: bold; text-align: right;">${data.nombre_personnes}</td>
                    </tr>
                  </table>
                </div>
                
                ${locationHtml}
                
                <!-- What to Expect -->
                <div style="margin: 32px 0;">
                  <h3 style="color: #1a1a2e; font-size: 16px; margin: 0 0 16px 0; font-family: 'Georgia', serif;">${programmeTitle}</h3>
                  <ul style="color: #444; font-size: 15px; line-height: 2; margin: 0; padding-left: 20px;">
                    ${bulletItems}
                  </ul>
                </div>
                
                <!-- Signature -->
                <div style="margin-top: 40px; padding-top: 24px; border-top: 1px solid #eee;">
                  <p style="color: #444; font-size: 16px; margin: 0;">
                    À très bientôt,
                  </p>
                  <p style="color: #1a1a2e; font-size: 16px; margin: 8px 0 0 0; font-weight: bold;">
                    L'équipe WeiD
                  </p>
                </div>
              </div>
              
              <!-- Footer -->
              <div style="text-align: center; margin-top: 40px; padding: 20px;">
                <p style="color: #888; font-size: 14px; margin: 0 0 8px 0;">
                  Des questions ? Contactez-nous
                </p>
                <a href="mailto:contact@weid.one" style="color: #d4a853; text-decoration: none; font-weight: bold;">contact@weid.one</a>
                
                <div style="margin-top: 24px; padding-top: 24px; border-top: 1px solid #ddd;">
                  <p style="color: #999; font-size: 12px; margin: 0;">
                    © ${new Date().getFullYear()} WeiD - Groupe d'enseignement supérieur<br/>
                    67 avenue Raymond Poincaré, 75016 Paris
                  </p>
                </div>
              </div>
            </div>
          </body>
          </html>
        `,
      });

      emailId = emailResponse.data?.id || null;
      console.log("JPO confirmation email sent:", emailId);

      // Send Slack notification (best effort - auto-routes to correct channel)
      sendSlackNotification({
        leadType: 'jpo',
        contactName: `${data.civilite} ${data.prenom} ${data.nom}`,
        email: data.email,
        program: data.programme,
        details: {
          'Date': formattedDate,
          'Personnes': data.nombre_personnes,
          'Téléphone': data.telephone,
          'Type': eventLabel,
        }
      }).catch(err => console.error("Slack notification error:", err));

      // Log email event for tracking
      const { error: emailEventError } = await supabase
        .from("email_events")
        .insert({
          contact_id: contactId,
          email_type: "jpo",
          program: data.programme,
          subject: subject,
          recipient_email: data.email,
          resend_email_id: emailId,
          status: "sent",
          sent_at: new Date().toISOString(),
        });

      if (emailEventError) {
        console.error("Error recording email event:", emailEventError);
      } else {
        console.log("Email event recorded for tracking");
      }
    } catch (emailErr) {
      console.error("JPO email send failed:", emailErr);
    }

    return new Response(
      JSON.stringify({ ok: true, contact_id: contactId }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } },
    );
  } catch (error: any) {
    console.error("submit-jpo-registration error:", error);
    return new Response(JSON.stringify({ error: error?.message ?? "Unknown error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
