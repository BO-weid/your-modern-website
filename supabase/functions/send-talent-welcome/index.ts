import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SITE_URL = "https://weid.education";

async function hmacToken(contactId: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(contactId));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

function buildWelcomeEmailHtml(firstName: string, brochureUrl: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f8f7f4;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8f7f4;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;">
        <tr><td align="center" style="padding-bottom:32px;">
          <h1 style="color:#1a1a2e;font-size:28px;margin:0;font-family:Georgia,serif;">WeiD</h1>
        </td></tr>
        <tr><td style="background:#ffffff;border-radius:12px;padding:40px;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
          <h2 style="color:#1a1a2e;font-size:22px;margin:0 0 20px 0;font-family:Georgia,serif;">Bonjour ${firstName},</h2>
          <p style="color:#333;font-size:16px;line-height:1.6;margin:0 0 16px 0;font-family:Georgia,serif;">
            Merci de l'intérêt que vous portez à <strong>WeiD School Talents</strong>.
          </p>
          <p style="color:#333;font-size:16px;line-height:1.6;margin:0 0 16px 0;font-family:Georgia,serif;">
            WeiD School Talents est le premier Bachelor parisien dédié aux sportifs de haut niveau et aux artistes qui souhaitent poursuivre leurs études supérieures sans renoncer à leur passion. Nous proposons un cursus aménagé sur 4 ans, conçu autour d'un équilibre exigeant entre ambition académique et pratique intensive.
          </p>
          <p style="color:#333;font-size:16px;line-height:1.6;margin:0 0 24px 0;font-family:Georgia,serif;">
            Si vous souhaitez découvrir notre programme en détail, vous pouvez télécharger notre brochure complète&nbsp;:
          </p>
          <div style="text-align:center;margin:32px 0;">
            <a href="${brochureUrl}" style="background:linear-gradient(135deg,#c9a227 0%,#d4af37 100%);color:#1a365d!important;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;display:inline-block;font-family:Georgia,serif;">Recevoir la brochure complète</a>
          </div>
          <p style="color:#333;font-size:16px;line-height:1.6;margin:24px 0 16px 0;font-family:Georgia,serif;">
            Vous pouvez également consulter directement notre site&nbsp;:
            <a href="${SITE_URL}/formations/weid-school-talents" style="color:#b8860b;">weid.education/formations/weid-school-talents</a>
          </p>
          <p style="color:#333;font-size:16px;line-height:1.6;margin:24px 0 0 0;font-family:Georgia,serif;">À très bientôt,</p>
          <p style="color:#333;font-size:16px;line-height:1.6;margin:0;font-family:Georgia,serif;"><strong>L'équipe WeiD</strong></p>
        </td></tr>
        <tr><td align="center" style="padding:20px;color:#666;font-size:13px;font-family:Georgia,serif;">
          Des questions ? <a href="mailto:contact@weid.one" style="color:#b8860b;">contact@weid.one</a><br>
          <span style="color:#999;font-size:12px;">© ${new Date().getFullYear()} WeiD — 67 avenue Raymond Poincaré, 75016 Paris</span>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE);

  // Verify caller is admin
  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
  const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: userData } = await userClient.auth.getUser();
  if (!userData?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
  const { data: isAdminData } = await userClient.rpc("is_admin");
  if (!isAdminData) {
    return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  try {
    const body = await req.json();
    const talentId: string | undefined = body.talentId;
    const email: string = (body.email || "").trim().toLowerCase();
    const firstName: string = (body.firstName || "").trim() || "vous";

    if (!email) {
      return new Response(JSON.stringify({ error: "email required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (!RESEND_API_KEY) {
      return new Response(JSON.stringify({ error: "RESEND_API_KEY missing" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Upsert contact by email
    let contactId: string | null = null;
    const { data: existing } = await supabase.from("contacts").select("id").ilike("email", email).maybeSingle();
    if (existing?.id) {
      contactId = existing.id;
    } else {
      const { data: newContact, error: insErr } = await supabase.from("contacts").insert({
        email,
        first_name: firstName === "vous" ? "" : firstName,
        last_name: (body.lastName || "").trim() || "",
        source: "manual_crm",
        programs_interested: ["school-talents"],
      }).select("id").single();
      if (insErr) throw insErr;
      contactId = newContact.id;
    }

    if (talentId && contactId) {
      await supabase.from("crm_talents").update({ contact_id: contactId }).eq("id", talentId);
    }

    const tokenSig = await hmacToken(contactId!, SERVICE_ROLE);
    const brochureUrl = `${SUPABASE_URL}/functions/v1/request-meta-brochure?c=${contactId}&t=${tokenSig}`;
    const subject = "Merci de votre intérêt pour WeiD School Talents";
    const html = buildWelcomeEmailHtml(firstName, brochureUrl);

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify({
        from: "WeiD School Talents <contact@weid.education>",
        to: [email],
        subject,
        html,
        reply_to: "contact@weid.one",
        tags: [{ name: "type", value: "manual_welcome" }],
      }),
    });
    const resendJson: any = await resendRes.json().catch(() => ({}));
    const resendId = resendJson?.id || null;

    await supabase.from("email_events").insert({
      contact_id: contactId,
      email_type: "manual_welcome",
      program: "school-talents",
      subject,
      recipient_email: email,
      resend_email_id: resendId,
      status: resendRes.ok ? "sent" : "failed",
      sent_at: new Date().toISOString(),
      error_message: resendRes.ok ? null : JSON.stringify(resendJson).slice(0, 500),
    });

    return new Response(JSON.stringify({ ok: resendRes.ok, contactId, resendId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("send-talent-welcome error:", err);
    return new Response(JSON.stringify({ error: err?.message || "error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
