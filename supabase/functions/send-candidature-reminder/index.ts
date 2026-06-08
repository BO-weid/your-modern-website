import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { getEmailWrapper } from "../_shared/email-templates.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Template = "jpo_no_app" | "partial_app" | "brochure_news";

const PROGRAM_PATH: Record<string, string> = {
  "prepa-ecg": "prepa-ecg",
  "prepa-mpsi": "prepa-mpsi",
  "prepa-pcsi": "prepa-pcsi",
  "prepa-scientifique": "prepa-scientifique",
  "school-talents": "school-talents",
  "mp-52": "mp-52",
};

const candidatureUrl = (program?: string | null) => {
  const slug = program && PROGRAM_PATH[program] ? PROGRAM_PATH[program] : "prepa-ecg";
  return `https://weid.education/candidature?program=${slug}`;
};

const SITE_URL = "https://weid.education";

// Lien signé (HMAC-SHA256(contactId) tronqué), même mécanique que
// request-meta-brochure / parcoursup-response. Permet aux boutons
// d'auto-classification du mail JPO de modifier la bonne fiche sans auth.
async function hmacToken(contactId: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(contactId));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

// Programmes "scientifiques" → page prépa scientifique ; sinon ECG / School Talents.
const SCIENTIFIQUE_PROGRAMS = new Set(["prepa-mpsi", "prepa-pcsi", "prepa-scientifique", "mp-52"]);
const interestLinkFor = (programs: string[] | null): { url: string; label: string } => {
  const list = programs || [];
  if (list.some((p) => SCIENTIFIQUE_PROGRAMS.has(p))) {
    return { url: `${SITE_URL}/formations/prepa-scientifique`, label: "Revoir notre prépa scientifique" };
  }
  if (list.includes("prepa-ecg")) {
    return { url: `${SITE_URL}/formations/prepa-ecg`, label: "Revoir notre prépa ECG" };
  }
  if (list.includes("school-talents")) {
    return { url: `${SITE_URL}/formations/weid-school-talents`, label: "Revoir WeiD School & Talents" };
  }
  return { url: `${SITE_URL}/formations/prepa-ecg`, label: "Revoir nos formations" };
};

// Bouton email (table = compatibilité clients mail). primary = plein foncé, sinon contour.
const emailButton = (href: string, label: string, primary = false) => `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 10px 0;">
      <tr>
        <td align="center">
          <a href="${href}" style="${primary
            ? "background: linear-gradient(135deg, #1a1a2e 0%, #2d2d52 100%); color: #ffffff !important; border: 1px solid #1a1a2e;"
            : "background: #ffffff; color: #1a1a2e !important; border: 1px solid #d8d2c4;"} padding: 14px 22px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; display: inline-block; font-family: Georgia, serif; min-width: 300px; text-align: center;">${label}</a>
        </td>
      </tr>
    </table>
`;

interface JpoLinks {
  premiereUrl: string;
  rdvUrl: string;
  perduUrl: string;
  interestUrl: string;
  interestLabel: string;
}

const buildJpoNoAppEmail = (firstName: string, links: JpoLinks) => {
  const content = `
    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">
      Les résultats Parcoursup viennent de tomber. Soulagement, hésitation ou déception : quelle que soit la nouvelle, nous tenions à prendre de vos nouvelles.
    </p>
    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 22px 0;">
      Nous avions eu plaisir à vous rencontrer lors de notre Journée Portes Ouvertes. Pour savoir comment vous accompagner au mieux, dites-nous simplement où vous en êtes. Un clic suffit&nbsp;:
    </p>

    ${emailButton(links.rdvUrl, "📞 Je suis en terminale, j'aimerais parler de ma candidature", true)}
    ${emailButton(links.premiereUrl, "🎓 Je suis en première, recontactez-moi l'an prochain")}
    ${emailButton(links.perduUrl, "🙂 J'ai eu le vœu de mes rêves, bonne continuation&nbsp;!")}

    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 30px 0 4px 0;">
      Envie de vous rafraîchir la mémoire sur ce que nous proposons&nbsp;?
    </p>
    <p style="text-align: center; margin: 6px 0 0 0;">
      <a href="${links.interestUrl}" style="color: #b8860b; font-weight: 600; text-decoration: none; font-family: Georgia, serif; font-size: 16px;">${links.interestLabel} →</a>
    </p>

    <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #666; margin: 28px 0 0 0;">
      Vous pouvez aussi simplement répondre à ce mail, nous vous répondrons personnellement.
    </p>
  `;
  return { content, subject: "Après Parcoursup, nous prenons de vos nouvelles" };
};

interface BrochureLinks {
  premiereUrl: string;
  candidatureUrl: string;
  jpoUrl: string;
  interestUrl: string;
  interestLabel: string;
}

// Relance "vous avez téléchargé notre brochure" : on prend des nouvelles du lead
// et on lui propose 3 portes d'entrée (terminale → formulaire de candidature,
// première → recontacter l'an prochain, ou s'inscrire à une JPO). Même mécanique
// de boutons signés que le mail Parcoursup.
const buildBrochureNewsEmail = (firstName: string, links: BrochureLinks) => {
  const content = `
    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">
      Il y a quelque temps, vous avez téléchargé notre brochure&nbsp;: merci de l'intérêt que vous portez à WeiD. Nous voulions prendre de vos nouvelles, et surtout savoir comment nous pouvons vous être utiles aujourd'hui.
    </p>
    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 22px 0;">
      Pour qu'on vous accompagne au mieux, dites-nous simplement où vous en êtes. Un clic suffit&nbsp;:
    </p>

    ${emailButton(links.candidatureUrl, "📝 Je suis en terminale et je voudrais savoir comment candidater", true)}
    ${emailButton(links.premiereUrl, "🎓 Je suis en première, recontactez-moi l'an prochain")}
    ${emailButton(links.jpoUrl, "📅 Je voudrais m'inscrire à une journée portes ouvertes")}

    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 30px 0 4px 0;">
      Envie de vous rafraîchir la mémoire sur ce que nous proposons&nbsp;?
    </p>
    <p style="text-align: center; margin: 6px 0 0 0;">
      <a href="${links.interestUrl}" style="color: #b8860b; font-weight: 600; text-decoration: none; font-family: Georgia, serif; font-size: 16px;">${links.interestLabel} →</a>
    </p>

    <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #666; margin: 28px 0 0 0;">
      Vous pouvez aussi simplement répondre à ce mail, nous vous répondrons personnellement.
    </p>
  `;
  return { content, subject: "Vous avez téléchargé notre brochure WeiD — comment pouvons-nous vous aider ?" };
};

const buildPartialAppEmail = (firstName: string, program?: string | null) => {
  const cta = candidatureUrl(program);
  const content = `
    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">
      Les résultats Parcoursup sont tombés. Quel que soit le vôtre, sachez que votre candidature à WeiD est toujours là, et nous aussi.
    </p>
    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">
      Vous l'aviez commencée&nbsp;; il ne manque que quelques éléments pour que nous puissions l'étudier. Cela ne prend que quelques minutes, et notre équipe pédagogique reviendra vite vers vous.
    </p>

    <div style="margin: 24px 0; padding: 16px 20px; background-color: #faf7f2; border-left: 3px solid #b8860b; border-radius: 6px;">
      <p style="font-family: Georgia, serif; font-size: 15px; color: #1a1a2e; margin: 0;">
        💡 Reprenez là où vous en étiez : tous vos éléments déjà saisis sont conservés.
      </p>
    </div>

    ${emailButton(cta, "→ Reprendre ma candidature", true)}

    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 30px 0 4px 0;">
      Besoin de plus d'avis avant de trancher&nbsp;?
    </p>
    <p style="text-align: center; margin: 6px 0 0 0;">
      <a href="${SITE_URL}/temoignages" style="color: #b8860b; font-weight: 600; text-decoration: none; font-family: Georgia, serif; font-size: 16px;">Lire les témoignages de nos élèves →</a>
    </p>

    <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #666; margin: 28px 0 0 0;">
      Une question, une hésitation&nbsp;? Répondez à ce mail&nbsp;: nous sommes là pour vous accompagner.
    </p>
  `;
  return { content, subject: "Après Parcoursup, votre candidature WeiD est toujours là" };
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(
      authHeader.replace("Bearer ", ""),
    );
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const admin = createClient(supabaseUrl, supabaseServiceKey);
    const { data: roleRow } = await admin
      .from("user_roles").select("role")
      .eq("user_id", userData.user.id).eq("role", "admin").maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const contactId = body?.contactId as string | undefined;
    const template = body?.template as Template | undefined;
    if (!contactId || typeof contactId !== "string") {
      return new Response(JSON.stringify({ error: "contactId requis" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (template !== "jpo_no_app" && template !== "partial_app" && template !== "brochure_news") {
      return new Response(JSON.stringify({ error: "template invalide" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: contact, error: cErr } = await admin
      .from("contacts")
      .select("id, first_name, last_name, email, civilite, programs_interested")
      .eq("id", contactId).maybeSingle();
    if (cErr || !contact) {
      return new Response(JSON.stringify({ error: "Contact introuvable" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!contact.email) {
      return new Response(JSON.stringify({ error: "Contact sans email" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let program: string | null = null;
    if (template === "partial_app") {
      const { data: cand } = await admin
        .from("candidatures")
        .select("program, status, submitted_at, created_at")
        .eq("contact_id", contactId)
        .order("created_at", { ascending: false })
        .limit(5);
      const partial = (cand || []).find((c: any) => !c.submitted_at || c.status === "en_cours");
      program = partial?.program || cand?.[0]?.program || null;
    }

    const firstName = contact.first_name || "";

    // Token signé pour les boutons d'auto-classification du mail JPO.
    const token = await hmacToken(contactId, supabaseServiceKey);
    const responseBase = `${supabaseUrl}/functions/v1/parcoursup-response?c=${contactId}&t=${token}`;
    const interest = interestLinkFor((contact as any).programs_interested ?? null);

    let content: string;
    let subject: string;
    if (template === "jpo_no_app") {
      ({ content, subject } = buildJpoNoAppEmail(firstName, {
        premiereUrl: `${responseBase}&choice=premiere`,
        rdvUrl: `${responseBase}&choice=terminale_rdv`,
        perduUrl: `${responseBase}&choice=terminale_perdu`,
        interestUrl: interest.url,
        interestLabel: interest.label,
      }));
    } else if (template === "brochure_news") {
      ({ content, subject } = buildBrochureNewsEmail(firstName, {
        premiereUrl: `${responseBase}&choice=premiere`,
        candidatureUrl: `${responseBase}&choice=terminale_candidature`,
        jpoUrl: `${responseBase}&choice=jpo_inscription`,
        interestUrl: interest.url,
        interestLabel: interest.label,
      }));
    } else {
      ({ content, subject } = buildPartialAppEmail(firstName, program));
    }

    const emailHtml = getEmailWrapper(content, firstName, contact.civilite || "", contact.last_name || "");

    const emailResponse = await resend.emails.send({
      from: "WeiD <contact@weid.education>",
      to: [contact.email],
      reply_to: "contact@weid.one",
      subject,
      html: emailHtml,
    });

    if ((emailResponse as any)?.error) {
      console.error("send-candidature-reminder resend error", (emailResponse as any).error);
      return new Response(JSON.stringify({ error: (emailResponse as any).error?.message || "Resend error" }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    await admin
      .from("contacts")
      .update({
        candidature_reminder_sent_at: new Date().toISOString(),
        candidature_reminder_type: template,
      } as any)
      .eq("id", contactId);

    await admin.from("email_events").insert({
      contact_id: contactId,
      email_type: `candidature_reminder_${template}`,
      program,
      subject,
      recipient_email: contact.email,
      resend_email_id: emailResponse.data?.id || null,
      status: "sent",
      sent_at: new Date().toISOString(),
    });

    return new Response(
      JSON.stringify({ success: true, email_id: emailResponse.data?.id, template }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e: any) {
    console.error("send-candidature-reminder error", e);
    return new Response(JSON.stringify({ error: e?.message || "Erreur interne" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
