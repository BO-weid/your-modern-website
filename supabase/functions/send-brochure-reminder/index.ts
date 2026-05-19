import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { getEmailTemplate, replaceVariables, getEmailWrapper } from "../_shared/email-templates.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const SITE_BASE_URL = "https://weid.education";
const normalizeEmailLinks = (html: string): string =>
  html
    .replace(/https?:\/\/www\.weid\.education/gi, SITE_BASE_URL)
    .replace(/https?:\/\/weid\.one/gi, SITE_BASE_URL);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const BROCHURE_MAP: Record<string, { filename: string; displayName: string; filiere: string; emailType?: string }> = {
  "prepa-ecg": { filename: "brochure-prepa-ecg.pdf", displayName: "Prépa ECG", filiere: "ECG" },
  "school-talents": { filename: "Brochure_WeiD_School_Talents.pdf", displayName: "WeiD School Talents", filiere: "WeiD School Talents" },
  "prepa-scientifique": { filename: "brochure-prepa-scientifique.pdf", displayName: "Prépa Scientifique", filiere: "Prépa Scientifique" },
  "programme-officiel-mpsi": { filename: "programme-officiel-mpsi.pdf", displayName: "Programme Officiel MPSI", filiere: "MPSI", emailType: "programme-officiel" },
  "programme-officiel-ecg": { filename: "programme-officiel-ecg.pdf", displayName: "Programme Officiel ECG", filiere: "ECG", emailType: "programme-officiel" },
  "programme-officiel-pcsi": { filename: "programme-officiel-pcsi.pdf", displayName: "Programme Officiel PCSI", filiere: "PCSI", emailType: "programme-officiel" },
  "comparatif-sportifs": { filename: "comparatif-formations-sportifs.pdf", displayName: "Comparatif formations sportifs de haut niveau", filiere: "WeiD School Talents" },
  "summer-camp-tennis": { filename: "brochure-summer-camp-tennis.pdf", displayName: "Summer Camp — Formule Tennis", filiere: "Summer Camp", emailType: "summer-camp" },
  "summer-camp-aventure": { filename: "brochure-summer-camp-aventure.pdf", displayName: "Summer Camp — Formule Aventure", filiere: "Summer Camp", emailType: "summer-camp" },
};

// Minimal fallbacks (used only if DB template absent — kept short to mirror send-brochure intent)
const FALLBACK_PREPA = `
  <div class="content">
    <p>Merci de l'intérêt que vous portez à <strong>WeiD</strong> et à notre programme <strong>{{programDisplayName}}</strong>.</p>
    <p>Vous trouverez en pièce jointe notre brochure.</p>
  </div>`;
const FALLBACK_PROGRAMME = `
  <div class="content">
    <p>Merci de l'intérêt que vous portez à la <strong>prépa {{filiere}} de WeiD</strong>.</p>
    <p>Vous trouverez en pièce jointe le <strong>programme officiel {{filiere}}</strong>.</p>
  </div>`;
const FALLBACK_SCHOOL_TALENTS = `
  <div class="content">
    <p>Merci de l'intérêt que vous portez à <strong>WeiD School Talents</strong>.</p>
    <p>Vous trouverez en pièce jointe notre brochure.</p>
  </div>`;
const FALLBACK_COMPARATIF = `
  <div class="content">
    <p>Merci de l'intérêt que vous portez aux <strong>formations post-bac pour sportifs de haut niveau</strong>.</p>
    <p>Vous trouverez en pièce jointe notre guide comparatif.</p>
  </div>`;
const FALLBACK_SUMMER_CAMP = `
  <div class="content">
    <p>Merci de l'intérêt que vous portez au <strong>{{programDisplayName}}</strong> de WeiD&nbsp;!</p>
    <p>Vous trouverez en pièce jointe la brochure complète : programme pédagogique, encadrement, informations pratiques et modalités d'inscription.</p>
  </div>
  <div class="cta" style="text-align:center; margin: 24px 0;">
    <a href="https://weid.education/formations/prepa-ecg/stages/summer-camp" class="button">Découvrir le Summer Camp</a>
    <a href="https://calendly.com/simon-chaussende/rdv" class="button" style="margin-left:12px; background:#1a1a2e; color:#ffffff !important;">Prendre RDV</a>
  </div>`;

const RESEND_BANNER = `
  <p style="font-style: italic; color: #888; font-size: 13px; margin: 0 0 18px 0; padding: 10px 14px; border-left: 3px solid #e8e4dc; background: #faf9f6;">
    Pour faire suite à votre demande, voici à nouveau notre brochure — au cas où notre précédent envoi vous aurait échappé.
  </p>
`;

async function buildBrochureEmail(
  supabase: any,
  program: string,
  firstName: string,
  civilite: string,
  lastName: string

): Promise<{ subject: string; html: string; filename: string; filiere: string } | null> {
  const info = BROCHURE_MAP[program];
  if (!info) return null;

  const isProgrammeOfficiel = info.emailType === "programme-officiel";
  const isComparatifSportifs = program === "comparatif-sportifs";
  const isSchoolTalents = program === "school-talents";
  const isSummerCamp = info.emailType === "summer-camp";

  let templateName: string;
  if (isSummerCamp) templateName = "Téléchargement brochure Summer Camp";
  else if (isComparatifSportifs) templateName = "Téléchargement comparatif sportifs";
  else if (isProgrammeOfficiel) templateName = "Téléchargement programme officiel";
  else if (isSchoolTalents) templateName = "Téléchargement brochure School Talents";
  else templateName = "Téléchargement brochure";

  const dbTemplate = await getEmailTemplate(supabase, templateName);

  const variables: Record<string, string> = {
    firstName,
    civilite: civilite || "",
    program,
    programDisplayName: info.displayName,
    filiere: info.filiere,
  };

  let subject: string;
  let content: string;
  if (dbTemplate) {
    subject = replaceVariables(dbTemplate.subject, variables);
    content = replaceVariables(dbTemplate.html_content, variables);
  } else {
    if (isSummerCamp) {
      subject = `Votre brochure WeiD - ${info.displayName}`;
      content = FALLBACK_SUMMER_CAMP;
    } else if (isComparatifSportifs) {
      subject = "Votre guide : Formations post-bac pour sportifs de haut niveau";
      content = FALLBACK_COMPARATIF;
    } else if (isProgrammeOfficiel) {
      subject = `Votre Programme Officiel ${info.filiere} - WeiD`;
      content = FALLBACK_PROGRAMME;
    } else if (isSchoolTalents) {
      subject = "Votre brochure WeiD School Talents";
      content = FALLBACK_SCHOOL_TALENTS;
    } else {
      subject = `Votre brochure WeiD - ${info.displayName}`;
      content = FALLBACK_PREPA;
    }
    content = replaceVariables(content, variables);
  }

  // Inject the discreet "resend" mention at the very top of the content
  content = RESEND_BANNER + content;
  content = normalizeEmailLinks(content);

  const html = getEmailWrapper(content, isSchoolTalents ? "" : firstName, isSchoolTalents ? "" : civilite, isSchoolTalents ? "" : lastName);
  return { subject, html, filename: info.filename, filiere: info.filiere };
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { contactId, program, preview } = await req.json();
    if (!contactId) {
      return new Response(JSON.stringify({ error: "contactId required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: contact, error: ce } = await supabase
      .from("contacts")
      .select("id, first_name, last_name, civilite, email, programs_interested, source")
      .eq("id", contactId)
      .single();
    if (ce || !contact) {
      return new Response(JSON.stringify({ error: "Contact introuvable" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: brochures } = await supabase
      .from("interactions")
      .select("id, program, interaction_type, created_at")
      .eq("contact_id", contactId)
      .or("interaction_type.eq.brochure,interaction_type.eq.brochure_download,interaction_type.eq.programme_officiel,interaction_type.eq.rankings_download")
      .order("created_at", { ascending: false });

    const fromInteractions = (brochures || [])
      .map((b: any) => b.program)
      .filter((p: any): p is string => !!p && !!BROCHURE_MAP[p]);
    const fromInterests = ((contact as any).programs_interested || [])
      .filter((p: string) => !!BROCHURE_MAP[p]);

    let availablePrograms = [...new Set([...fromInteractions, ...fromInterests])];
    if (availablePrograms.length === 0) availablePrograms = Object.keys(BROCHURE_MAP);

    const chosen = program && BROCHURE_MAP[program] ? program : availablePrograms[0];
    if (!chosen || !BROCHURE_MAP[chosen]) {
      return new Response(JSON.stringify({ error: "Aucune brochure connue à renvoyer pour ce contact" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const built = await buildBrochureEmail(
      supabase,
      chosen,
      contact.first_name || "",
      (contact as any).civilite || "",
      (contact as any).last_name || ""
    );
    if (!built) {
      return new Response(JSON.stringify({ error: "Programme non géré" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (preview) {
      return new Response(JSON.stringify({
        subject: built.subject,
        html: built.html,
        program: chosen,
        filiere: built.filiere,
        recipient: contact.email,
        availablePrograms: [...new Set(availablePrograms)],
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Download attachment
    let base64: string | null = null;
    const { data: file } = await supabase.storage.from("brochures").download(built.filename);
    if (file) {
      const buf = new Uint8Array(await file.arrayBuffer());
      let bin = "";
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      base64 = btoa(bin);
    } else {
      try {
        const r = await fetch(`https://interactive-sparkle-hub.lovable.app/brochures/${built.filename}`);
        if (r.ok) {
          const buf = new Uint8Array(await (await r.blob()).arrayBuffer());
          let bin = "";
          for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
          base64 = btoa(bin);
        }
      } catch (_) { /* ignore */ }
    }

    const payload: any = {
      from: "WeiD <contact@weid.education>",
      to: [contact.email],
      subject: built.subject,
      html: built.html,
    };
    if (base64) payload.attachments = [{ filename: built.filename, content: base64 }];

    const sent = await resend.emails.send(payload);
    if ((sent as any).error) {
      console.error("Resend error:", (sent as any).error);
      return new Response(JSON.stringify({ error: (sent as any).error.message || "Resend failed" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resendId = sent.data?.id || null;
    await supabase.from("email_events").insert({
      contact_id: contactId,
      email_type: "brochure_resend_manual",
      program: chosen,
      subject: built.subject,
      recipient_email: contact.email,
      resend_email_id: resendId,
      status: "sent",
      sent_at: new Date().toISOString(),
    });
    await supabase.from("email_reminders").insert({
      contact_id: contactId,
      reminder_type: "manual",
      trigger_reason: "admin_manual_brochure_resend",
      email_type: "brochure",
      program: chosen,
      status: "sent",
      sent_at: new Date().toISOString(),
      resend_email_id: resendId,
    });

    return new Response(JSON.stringify({ success: true, email_id: resendId, program: chosen }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error(e);
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
};

serve(handler);
