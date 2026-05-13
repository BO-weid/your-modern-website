// @ts-nocheck
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

interface TestPayload {
  campaignId: string;
  toEmail: string;
  // Optional: render with this contact's variables. If absent, uses first contact in segment.
  sampleContactId?: string;
}

const VARIABLE_PATTERN = /\{\{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\}\}/g;

// Renders {{var}} in template with vars map. Smart fallbacks for empty values.
function renderTemplate(input: string, vars: Record<string, string | null | undefined>) {
  if (!input) return "";
  // First, sentence-level fallback: if a line contains only a variable that's empty,
  // we just render to empty string (the line stays present but the variable disappears).
  return input.replace(VARIABLE_PATTERN, (_m, name) => {
    const v = vars[name];
    if (v === undefined || v === null || String(v).trim() === "") {
      // Special case: prenom -> graceful greeting
      if (name === "prenom") return "";
      return "";
    }
    return String(v);
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { campaignId, toEmail, sampleContactId } = (await req.json()) as TestPayload;
    if (!campaignId || !toEmail) {
      return new Response(JSON.stringify({ error: "campaignId et toEmail requis" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch campaign
    const { data: campaign, error: campErr } = await supabase
      .from("email_campaigns")
      .select("*")
      .eq("id", campaignId)
      .maybeSingle();
    if (campErr || !campaign) {
      return new Response(JSON.stringify({ error: "Campagne introuvable" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Resolve sample contact: explicit -> first in segment
    let sampleVars: Record<string, string | null> = {
      prenom: "",
      nom: "",
      niveau_etudes: "",
      discipline: "",
      nature_lead: "",
      artiste_ou_sportif: "",
    };

    if (sampleContactId) {
      const { data: c } = await supabase
        .from("contacts")
        .select("first_name,last_name,classe,discipline_artistique,nature_lead,artiste_ou_sportif")
        .eq("id", sampleContactId)
        .maybeSingle();
      if (c) {
        sampleVars = {
          prenom: c.first_name ?? "",
          nom: c.last_name ?? "",
          niveau_etudes: c.classe ?? "",
          discipline: c.discipline_artistique ?? "",
          nature_lead: c.nature_lead ?? "",
          artiste_ou_sportif: c.artiste_ou_sportif ?? "",
        };
      }
    } else {
      const filters = (campaign.segment_filters as any) ?? {};
      const manual = (campaign.manual_recipient_ids as string[] | null) ?? null;
      const { data: rows } = await supabase.rpc("get_campaign_recipients", {
        p_filters: filters,
        p_exclude_recent_days: 7,
        p_manual_recipient_ids: manual,
        p_limit: 1,
        p_offset: 0,
      });
      const first = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
      if (first) {
        sampleVars = {
          prenom: first.first_name ?? "",
          nom: first.last_name ?? "",
          niveau_etudes: first.classe ?? first.niveau_etudes_talent ?? "",
          discipline: first.discipline_artistique ?? first.discipline_talent ?? "",
          nature_lead: first.nature_lead ?? "",
          artiste_ou_sportif: first.artiste_ou_sportif ?? "",
        };
      }
    }

    const renderedSubject = renderTemplate(campaign.subject ?? "", sampleVars);
    const renderedBody = renderTemplate(campaign.body_text ?? "", sampleVars);
    const htmlBody = `<div style="font-family:Inter,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#0f172a">${renderedBody.replace(/\n/g, "<br/>")}</div>`;

    // Send via Resend gateway
    const resp = await fetch(`${GATEWAY_URL}/emails`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
        "X-Connection-Api-Key": Deno.env.get("RESEND_API_KEY")!,
      },
      body: JSON.stringify({
        from: `${campaign.from_name} <${campaign.from_email}>`,
        to: [toEmail],
        subject: `[TEST] ${renderedSubject}`,
        html: htmlBody,
        reply_to: campaign.reply_to,
        tags: [{ name: "kind", value: "campaign-test" }],
      }),
    });

    const result = await resp.json();
    if (!resp.ok) {
      console.error("Resend error", result);
      return new Response(JSON.stringify({ error: "Échec envoi Resend", detail: result }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Update test_sent_at on the campaign — not a real send, so no email_campaign_recipients row
    await supabase
      .from("email_campaigns")
      .update({ test_sent_at: new Date().toISOString() })
      .eq("id", campaignId);

    return new Response(
      JSON.stringify({ success: true, resend_id: result.id, sample: sampleVars }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("send-campaign-test error", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
