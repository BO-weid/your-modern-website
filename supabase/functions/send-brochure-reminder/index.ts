import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const BROCHURE_MAP: Record<string, { filename: string; filiere: string }> = {
  "prepa-ecg": { filename: "brochure-prepa-ecg.pdf", filiere: "ECG" },
  "school-talents": { filename: "Brochure_WeiD_School_Talents.pdf", filiere: "WeiD School Talents" },
  "prepa-scientifique": { filename: "brochure-prepa-scientifique.pdf", filiere: "Prépa Scientifique" },
  "programme-officiel-mpsi": { filename: "programme-officiel-mpsi.pdf", filiere: "MPSI" },
  "programme-officiel-ecg": { filename: "programme-officiel-ecg.pdf", filiere: "ECG" },
  "programme-officiel-pcsi": { filename: "programme-officiel-pcsi.pdf", filiere: "PCSI" },
  "comparatif-sportifs": { filename: "comparatif-formations-sportifs.pdf", filiere: "WeiD School Talents" },
};

function buildHtml(prenom: string, filiere: string, jpoUrl: string) {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Votre brochure ${filiere}</title></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Georgia,serif;color:#1a1a2e;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f4f4;padding:30px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border-radius:8px;overflow:hidden;">
        <tr><td style="background:#ffffff;padding:32px 24px;text-align:center;">
          <span style="color:#1a1a2e;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:bold;letter-spacing:1px;">WeiD</span>
        </td></tr>
        <tr><td style="padding:32px 36px;font-size:15px;line-height:1.6;color:#1a1a2e;">
          <p style="margin:0 0 16px;">Bonjour ${prenom},</p>
          <p style="margin:0 0 16px;">Il y a quelque temps, vous nous aviez demandé notre brochure <strong>${filiere}</strong>. Il est possible que vous ne l'ayez jamais reçue ou que notre précédent email se soit perdu — veuillez nous en excuser.</p>
          <p style="margin:0 0 16px;">Vous trouverez en pièce jointe la brochure <strong>${filiere}</strong> que vous aviez demandée, pour que vous puissiez (re)découvrir notre programme.</p>
          <p style="margin:0 0 16px;">Par ailleurs, nous organisons régulièrement des <strong>Journées Portes Ouvertes</strong> : un moment privilégié pour visiter notre campus, rencontrer nos professeurs et échanger avec nos étudiants.</p>
          <div style="text-align:center;margin:28px 0;">
            <a href="${jpoUrl}" style="background:linear-gradient(135deg,#c9a227 0%,#d4af37 100%);color:#1a365d;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:600;display:inline-block;">Réserver ma place à une JPO</a>
          </div>
          <p style="margin:0 0 16px;">Si vous avez la moindre question, notre équipe reste disponible pour échanger avec vous.</p>
          <p style="margin:24px 0 0;">À très bientôt,<br/><strong>L'équipe WeiD</strong></p>
        </td></tr>
        <tr><td style="background:#f8f7f4;padding:20px;text-align:center;font-size:12px;color:#666;border-top:1px solid #e8e4dc;">
          <p style="margin:0 0 6px;">Des questions ? Contactez-nous à <a href="mailto:contact@weid.one" style="color:#c9a227;">contact@weid.one</a></p>
          <p style="margin:0;">© 2026 WeiD &middot; 67 avenue Raymond Poincaré, 75016 Paris</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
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
      .from("contacts").select("id, first_name, email, programs_interested, source").eq("id", contactId).single();
    if (ce || !contact) {
      return new Response(JSON.stringify({ error: "Contact introuvable" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // List brochure interactions (any type that suggests brochure download)
    const { data: brochures } = await supabase
      .from("interactions")
      .select("id, program, interaction_type, created_at")
      .eq("contact_id", contactId)
      .or("interaction_type.eq.brochure,interaction_type.eq.brochure_download,interaction_type.eq.programme_officiel,interaction_type.eq.rankings_download")
      .order("created_at", { ascending: false });

    const fromInteractions = (brochures || [])
      .map(b => b.program)
      .filter((p): p is string => !!p && !!BROCHURE_MAP[p]);

    // Fallback: programs_interested on the contact
    const fromInterests = ((contact as any).programs_interested || [])
      .filter((p: string) => !!BROCHURE_MAP[p]);

    let availablePrograms = [...new Set([...fromInteractions, ...fromInterests])];

    // Ultimate fallback: allow admin to pick any brochure
    if (availablePrograms.length === 0) {
      availablePrograms = Object.keys(BROCHURE_MAP);
    }

    const chosen = program && BROCHURE_MAP[program]
      ? program
      : availablePrograms[0];

    if (!chosen || !BROCHURE_MAP[chosen]) {
      return new Response(JSON.stringify({ error: "Aucune brochure connue à renvoyer pour ce contact" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const info = BROCHURE_MAP[chosen];
    const jpoUrl = "https://weid.education/portes-ouvertes";
    const subject = `Votre brochure ${info.filiere} — venez nous rencontrer en JPO`;
    const html = buildHtml(contact.first_name || "", info.filiere, jpoUrl);

    if (preview) {
      return new Response(JSON.stringify({
        subject, html, program: chosen, filiere: info.filiere,
        recipient: contact.email,
        availablePrograms: [...new Set(availablePrograms)],
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Download brochure attachment
    let base64: string | null = null;
    const { data: file } = await supabase.storage.from("brochures").download(info.filename);
    if (file) {
      const buf = new Uint8Array(await file.arrayBuffer());
      let bin = "";
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      base64 = btoa(bin);
    } else {
      try {
        const r = await fetch(`https://interactive-sparkle-hub.lovable.app/brochures/${info.filename}`);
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
      subject,
      html,
    };
    if (base64) payload.attachments = [{ filename: info.filename, content: base64 }];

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
      email_type: "brochure_reminder_manual",
      program: chosen,
      subject,
      recipient_email: contact.email,
      resend_email_id: resendId,
      status: "sent",
      sent_at: new Date().toISOString(),
    });
    await supabase.from("email_reminders").insert({
      contact_id: contactId,
      reminder_type: "manual",
      trigger_reason: "admin_manual_brochure_reminder",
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
