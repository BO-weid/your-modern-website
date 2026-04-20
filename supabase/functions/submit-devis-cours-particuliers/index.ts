import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.48.1";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface DevisRequest {
  civilite?: string;
  prenom: string;
  nom: string;
  email: string;
  telephone?: string;
  code_postal?: string;
  prenom_eleve?: string;
  niveau_eleve?: string;
  etablissement?: string;
  matieres?: string[];
  heures_par_semaine?: string;
  tier_souhaite?: string;
  date_demarrage?: string;
  objectif?: string;
  commentaire?: string;
}

function safeString(v: unknown, max = 500): string {
  if (typeof v !== "string") return "";
  return v.trim().slice(0, max);
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const NIVEAU_LABELS: Record<string, string> = {
  seconde: "Seconde",
  premiere: "Première",
  terminale: "Terminale",
  "prepa-ecg-1": "Prépa ECG 1ère année",
  "prepa-ecg-2": "Prépa ECG 2ème année",
  "prepa-scientifique-1": "Prépa MPSI / PCSI",
  "prepa-scientifique-2": "Prépa MP / PC / PSI",
  autre: "Autre",
};

const TIER_LABELS: Record<string, string> = {
  sans_preference: "Sans préférence",
  etudiant: "Étudiant en grande école — 80 €/h",
  professeur: "Professeur — 95 €/h",
  engage: "Professeur engagé — 115 €/h",
  hors_classe: "Professeur hors classe — 130 €/h",
};

async function sendSlack(text: string) {
  const url = Deno.env.get("SLACK_WEBHOOK_GENERAL");
  if (!url) {
    console.log("No Slack webhook configured");
    return;
  }
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
  } catch (e) {
    console.error("Slack error:", e);
  }
}

const handler = async (req: Request): Promise<Response> => {
  console.log("=== submit-devis-cours-particuliers: start ===");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as DevisRequest;
    console.log("Body received:", JSON.stringify(body));

    const prenom = safeString(body.prenom, 100);
    const nom = safeString(body.nom, 100);
    const email = safeString(body.email, 255).toLowerCase();
    const telephone = safeString(body.telephone, 30);

    if (!prenom || !nom) {
      return new Response(
        JSON.stringify({ success: false, error: "Prénom et nom requis" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    if (!email || !validateEmail(email)) {
      return new Response(
        JSON.stringify({ success: false, error: "Email valide requis" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Find or create contact
    const { data: existing } = await supabase
      .from("contacts")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    let contactId: string;
    let isNew = false;

    if (existing) {
      contactId = existing.id;
      await supabase
        .from("contacts")
        .update({
          first_name: prenom,
          last_name: nom,
          civilite: safeString(body.civilite, 10) || undefined,
          phone: telephone || undefined,
          code_postal: safeString(body.code_postal, 10) || undefined,
          updated_at: new Date().toISOString(),
        })
        .eq("id", contactId);
    } else {
      isNew = true;
      const { data: newContact, error: insertError } = await supabase
        .from("contacts")
        .insert({
          email,
          first_name: prenom,
          last_name: nom,
          civilite: safeString(body.civilite, 10) || null,
          phone: telephone || null,
          code_postal: safeString(body.code_postal, 10) || null,
          source: "devis_cours_particuliers",
          status: "new",
          first_interaction_at: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (insertError) {
        console.error("Insert contact error:", insertError);
        throw insertError;
      }
      contactId = newContact.id;
    }

    // Build comments summary
    const niveauLabel = body.niveau_eleve
      ? NIVEAU_LABELS[body.niveau_eleve] || body.niveau_eleve
      : "";
    const tierLabel = body.tier_souhaite
      ? TIER_LABELS[body.tier_souhaite] || body.tier_souhaite
      : "";
    const matieres = Array.isArray(body.matieres) ? body.matieres.join(", ") : "";

    const summaryLines = [
      body.prenom_eleve ? `Élève: ${body.prenom_eleve}` : null,
      niveauLabel ? `Niveau: ${niveauLabel}` : null,
      body.etablissement ? `Établissement: ${body.etablissement}` : null,
      matieres ? `Matières: ${matieres}` : null,
      body.heures_par_semaine ? `Volume: ${body.heures_par_semaine} h/sem` : null,
      tierLabel ? `Tier souhaité: ${tierLabel}` : null,
      body.date_demarrage ? `Démarrage: ${body.date_demarrage}` : null,
      body.objectif ? `Objectif: ${body.objectif}` : null,
      body.commentaire ? `\nCommentaire:\n${body.commentaire}` : null,
    ].filter(Boolean);

    // Create interaction
    const { error: interactionError } = await supabase
      .from("interactions")
      .insert({
        contact_id: contactId,
        interaction_type: "devis_cours_particuliers",
        program: "cours-particuliers",
        comments: summaryLines.join("\n"),
        submitted_at: new Date().toISOString(),
      });

    if (interactionError) {
      console.error("Interaction error:", interactionError);
    }

    // Slack
    await sendSlack(
      `🎓 *Nouvelle demande de devis Cours particuliers*\n` +
        `*${prenom} ${nom}* (${email}${telephone ? " · " + telephone : ""})\n` +
        (isNew ? "🆕 Nouveau contact" : "🔄 Contact existant") +
        `\n${summaryLines.join("\n")}`
    );

    // Confirmation email
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (resendKey) {
      const resend = new Resend(resendKey);
      try {
        await resend.emails.send({
          from: "WeiD <contact@weid.education>",
          to: [email],
          subject: "Votre demande de devis Cours particuliers — WeiD",
          html: `
            <div style="font-family: Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
              <div style="background-color: #1a2744; color: white; padding: 24px; text-align: center;">
                <h1 style="margin: 0; font-size: 24px;">WeiD Mentorat</h1>
              </div>
              <div style="padding: 30px 24px; background: #ffffff;">
                <h2 style="color: #1a2744; margin-top: 0;">Bonjour ${prenom},</h2>
                <p>Nous avons bien reçu votre demande de devis pour des cours particuliers${
                  body.prenom_eleve ? ` pour <strong>${body.prenom_eleve}</strong>` : ""
                }.</p>
                <p>Un conseiller pédagogique WeiD vous rappellera <strong>sous 24 heures ouvrées</strong> pour échanger sur vos besoins et vous proposer le professeur le plus adapté.</p>
                <div style="background: #f8f6f1; padding: 20px; border-radius: 8px; margin: 24px 0;">
                  <p style="margin: 0 0 8px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #c87533;">Récapitulatif</p>
                  <p style="margin: 0; white-space: pre-line; font-size: 14px;">${summaryLines.join("\n")}</p>
                </div>
                <p>Si vous souhaitez échanger plus rapidement, vous pouvez réserver un créneau ici :<br>
                  <a href="https://calendly.com/simon-chaussende/rdv" style="color: #c87533;">Prendre RDV en visio</a>
                </p>
                <p style="margin-top: 32px;">À très vite,<br>L'équipe WeiD</p>
              </div>
              <div style="background: #1a2744; color: rgba(255,255,255,0.7); padding: 16px; text-align: center; font-size: 12px;">
                contact@weid.education · 01 84 88 32 69
              </div>
            </div>
          `,
        });
      } catch (emailError) {
        console.error("Email error:", emailError);
      }
    }

    console.log("=== submit-devis-cours-particuliers: success ===");
    return new Response(
      JSON.stringify({ success: true, contactId }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("submit-devis-cours-particuliers error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Erreur serveur",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
