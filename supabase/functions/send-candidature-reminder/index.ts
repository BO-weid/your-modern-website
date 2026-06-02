import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { getEmailWrapper } from "../_shared/email-templates.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Template = "jpo_no_app" | "partial_app";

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

const buildJpoNoAppEmail = (firstName: string) => {
  const cta = "https://weid.education/candidature";
  const content = `
    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">
      Nous étions très heureux de vous rencontrer lors de notre Journée Portes Ouvertes.
    </p>
    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">
      Vous avez pu découvrir le campus, échanger avec nos professeurs et nos étudiants, et entrevoir ce que signifie vivre et travailler à WeiD. Nous serions ravis de vous compter parmi nos prochains élèves.
    </p>
    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 24px 0;">
      Si vous souhaitez aller plus loin, la candidature ne prend que quelques minutes et nous permettra d'étudier votre dossier en priorité.
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 28px 0;">
      <tr>
        <td align="center">
          <a href="${cta}" style="background: linear-gradient(135deg, #1a1a2e 0%, #2d2d52 100%); color: #ffffff !important; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; display: inline-block; font-family: Georgia, serif;">→ Déposer ma candidature</a>
        </td>
      </tr>
    </table>

    <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #666; margin: 24px 0 0 0;">
      Si vous avez la moindre question, vous pouvez répondre directement à ce mail — nous vous répondrons personnellement.
    </p>
  `;
  return { content, subject: "Suite à notre rencontre à WeiD" };
};

const buildPartialAppEmail = (firstName: string, program?: string | null) => {
  const cta = candidatureUrl(program);
  const content = `
    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">
      Votre candidature à WeiD est déjà commencée — mais il manque quelques éléments pour que nous puissions l'étudier.
    </p>
    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">
      Cela ne prend que quelques minutes pour la finaliser. Une fois envoyée, notre équipe pédagogique reviendra rapidement vers vous.
    </p>

    <div style="margin: 24px 0; padding: 16px 20px; background-color: #faf7f2; border-left: 3px solid #b8860b; border-radius: 6px;">
      <p style="font-family: Georgia, serif; font-size: 15px; color: #1a1a2e; margin: 0;">
        💡 Reprenez là où vous en étiez : tous vos éléments déjà saisis sont conservés.
      </p>
    </div>

    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 28px 0;">
      <tr>
        <td align="center">
          <a href="${cta}" style="background: linear-gradient(135deg, #1a1a2e 0%, #2d2d52 100%); color: #ffffff !important; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; display: inline-block; font-family: Georgia, serif;">→ Reprendre ma candidature</a>
        </td>
      </tr>
    </table>

    <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #666; margin: 24px 0 0 0;">
      Si vous rencontrez une difficulté, répondez à ce mail : nous sommes là pour vous accompagner.
    </p>
  `;
  return { content, subject: "Votre candidature WeiD vous attend" };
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
    if (template !== "jpo_no_app" && template !== "partial_app") {
      return new Response(JSON.stringify({ error: "template invalide" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: contact, error: cErr } = await admin
      .from("contacts")
      .select("id, first_name, last_name, email, civilite")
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
    const { content, subject } = template === "jpo_no_app"
      ? buildJpoNoAppEmail(firstName)
      : buildPartialAppEmail(firstName, program);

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
