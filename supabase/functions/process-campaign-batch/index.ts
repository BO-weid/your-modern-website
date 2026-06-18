// @ts-nocheck
//
// process-campaign-batch — cron, traite 100 destinataires/min.
//
// IMPORTANT — NE PAS REVENIR AU CONNECTOR GATEWAY LOVABLE.
// Appel direct à https://api.resend.com avec RESEND_API_KEY (secret Supabase),
// par cohérence avec toutes les autres edge functions Resend du projet.
// Voir send-campaign-test/index.ts pour le détail des raisons.
//
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { getEmailWrapper, getVariantEmailWrapper, francoisLibertRdvCard, type WrapperVariant } from "../_shared/email-templates.ts";
import { markdownToEmailHtml } from "../_shared/markdownToEmailHtml.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RESEND_API = "https://api.resend.com/emails";
const BATCH_SIZE = 100;
const MAX_RETRIES = 3;
const VARIABLE_PATTERN = /\{\{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\}\}/g;

function renderTemplate(input: string, vars: Record<string, string>): string {
  if (!input) return "";
  // Line-aware fallback: if a line contains a template var that's empty,
  // remove the variable. If after rendering the line becomes empty, drop the line.
  return input
    .split("\n")
    .map((line) => {
      let lineHasEmptyVar = false;
      const rendered = line.replace(VARIABLE_PATTERN, (m, name) => {
        if (name === "RDV_CARD" || name === "UNSUBSCRIBE_URL") return m;
        const v = vars[name];
        if (v === undefined || v === null || String(v).trim() === "") {
          lineHasEmptyVar = true;
          return "";
        }
        return String(v);
      });
      if (lineHasEmptyVar && rendered.trim() === "") return null;
      return rendered;
    })
    .filter((l) => l !== null)
    .join("\n");
}

function injectRdvCard(html: string, cardHtml: string, include: boolean): string {
  const TOKEN = /\{\{\s*RDV_CARD\s*\}\}/g;
  if (!include) return html.replace(TOKEN, "");
  if (TOKEN.test(html)) {
    return html
      .replace(/<p[^>]*>\s*\{\{\s*RDV_CARD\s*\}\}\s*<\/p>/g, cardHtml)
      .replace(TOKEN, cardHtml);
  }
  return html + cardHtml;
}

// Conversion Markdown → HTML inline-stylisé déléguée à markdownToEmailHtml.

async function makeUnsubscribeToken(contactId: string, campaignId: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const payload = `${contactId}|${campaignId}`;
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  const sigHex = Array.from(new Uint8Array(sigBuf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  const raw = `${payload}|${sigHex}`;
  // base64url
  return btoa(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function injectUnsubscribeFooter(html: string, unsubUrl: string): string {
  if (html.includes("{{UNSUBSCRIBE_URL}}")) {
    return html.replaceAll("{{UNSUBSCRIBE_URL}}", unsubUrl);
  }
  const footer = `
    <p style="text-align:center;color:#999;font-size:11px;margin-top:30px;font-family:Georgia,serif;">
      <a href="${unsubUrl}" style="color:#999;text-decoration:underline;">Se désinscrire</a>
    </p>`;
  if (html.includes("</body>")) {
    return html.replace("</body>", `${footer}</body>`);
  }
  return html + footer;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const resendKey = Deno.env.get("RESEND_API_KEY");
  const hmacSecret = Deno.env.get("UNSUBSCRIBE_HMAC_SECRET");
  if (!resendKey || !hmacSecret) {
    return new Response(JSON.stringify({ error: "missing_secrets" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // ---- (0) Activate scheduled campaigns whose time has come ----
  const nowIso = new Date().toISOString();
  const { data: dueScheduled } = await supabase
    .from("email_campaigns")
    .select("id")
    .eq("status", "scheduled")
    .lte("scheduled_at", nowIso);
  for (const c of dueScheduled ?? []) {
    try {
      await supabase.rpc("enqueue_campaign_recipients", { p_campaign_id: c.id });
    } catch (e) {
      console.error("schedule_enqueue_failed", c.id, (e as Error).message);
    }
  }

  // ---- (1) Per-campaign throttled selection ----
  // Fetch all campaigns currently sending, with their throttle_per_minute (= max emails per cron tick).
  const { data: activeCampaigns } = await supabase
    .from("email_campaigns")
    .select("id, name, subject, body_text, from_name, from_email, reply_to, wrapper_variant, include_rdv_card, throttle_per_minute, send_interval_seconds")
    .eq("status", "sending");

  if (!activeCampaigns || activeCampaigns.length === 0) {
    return new Response(JSON.stringify({ ok: true, processed: 0, activated_scheduled: (dueScheduled ?? []).length }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const campMap = new Map(activeCampaigns.map((c) => [c.id, c]));

  // For each active campaign, pick recipients respecting either:
  // - send_interval_seconds (cadence ultra-lente : 1 email max toutes les N secondes), ou
  // - throttle_per_minute (capped à BATCH_SIZE) si pas d'intervalle.
  const allPicked: any[] = [];
  for (const camp of activeCampaigns) {
    let limit: number;
    if (camp.send_interval_seconds && camp.send_interval_seconds > 0) {
      // Vérifie le dernier envoi de cette campagne — si trop récent, on skip ce tick.
      const { data: lastSent } = await supabase
        .from("email_campaign_recipients")
        .select("sent_at")
        .eq("campaign_id", camp.id)
        .not("sent_at", "is", null)
        .order("sent_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (lastSent?.sent_at) {
        const elapsedSec = (Date.now() - new Date(lastSent.sent_at).getTime()) / 1000;
        if (elapsedSec < camp.send_interval_seconds) {
          continue; // pas encore l'heure pour cette campagne
        }
      }
      limit = 1;
    } else {
      limit = Math.min(Math.max(camp.throttle_per_minute ?? 100, 1), BATCH_SIZE);
    }
    const { data: picks } = await supabase
      .from("email_campaign_recipients")
      .select("id, campaign_id, contact_id, email, personalization_data, retry_count")
      .eq("campaign_id", camp.id)
      .eq("status", "pending")
      .or(`next_retry_at.is.null,next_retry_at.lte.${nowIso}`)
      .order("created_at", { ascending: true })
      .limit(limit);
    if (picks && picks.length) allPicked.push(...picks);
  }

  if (allPicked.length === 0) {
    return new Response(JSON.stringify({ ok: true, processed: 0, activated_scheduled: (dueScheduled ?? []).length }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Lock the picked recipients by flipping status to 'sending'.
  const ids = allPicked.map((c) => c.id);
  const { data: locked, error: lockErr } = await supabase
    .from("email_campaign_recipients")
    .update({ status: "sending", updated_at: new Date().toISOString() })
    .in("id", ids)
    .eq("status", "pending")
    .select("id, campaign_id, contact_id, email, personalization_data, retry_count");

  if (lockErr) {
    return new Response(JSON.stringify({ error: "lock_failed", reason: lockErr.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }


  let sent = 0, errored = 0, retried = 0, throttled = false;
  const touchedCampaigns = new Set<string>();

  for (const rec of locked ?? []) {
    const camp = campMap.get(rec.campaign_id);
    if (!camp) {
      await supabase.from("email_campaign_recipients").update({
        status: "error",
        error_message: "campaign_not_found",
        updated_at: new Date().toISOString(),
      }).eq("id", rec.id);
      errored++;
      continue;
    }

    const vars = (rec.personalization_data ?? {}) as Record<string, string>;
    const renderedSubject = renderTemplate(camp.subject ?? "", vars).trim();
    const renderedBodyText = renderTemplate(camp.body_text ?? "", vars);
    const variant = (camp.wrapper_variant ?? null) as WrapperVariant | null;
    const includeRdv = !!camp.include_rdv_card;
    const rdvHtml = francoisLibertRdvCard();
    const innerHtml = injectRdvCard(markdownToEmailHtml(renderedBodyText), rdvHtml, includeRdv);
    const civilite = (vars.civilite ?? "").trim() || undefined;
    const prenom = (vars.prenom ?? "").trim();
    const nom = (vars.nom ?? "").trim();
    let html: string;
    if (variant === 'prepa' || variant === 'talents' || variant === 'talents_artiste') {
      html = getVariantEmailWrapper(innerHtml, variant);
    } else {
      html = getEmailWrapper(innerHtml, prenom, civilite, nom);
    }

    const token = await makeUnsubscribeToken(rec.contact_id ?? "", rec.campaign_id, hmacSecret);
    const unsubUrl = `https://weid.education/unsubscribe?t=${token}`;
    html = injectUnsubscribeFooter(html, unsubUrl);

    try {
      const res = await fetch(RESEND_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: `${camp.from_name} <${camp.from_email}>`,
          to: [rec.email],
          subject: renderedSubject,
          html,
          reply_to: camp.reply_to || undefined,
          headers: {
            "List-Unsubscribe": `<${unsubUrl}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        }),
      });

      touchedCampaigns.add(rec.campaign_id);

      if (res.status === 429) {
        // Rate-limited: revert this and remaining to pending, stop batch.
        const remainingIds = (locked ?? []).slice((locked ?? []).indexOf(rec)).map((r) => r.id);
        await supabase.from("email_campaign_recipients").update({
          status: "pending",
          next_retry_at: new Date(Date.now() + 60_000).toISOString(),
          updated_at: new Date().toISOString(),
        }).in("id", remainingIds);
        throttled = true;
        break;
      }

      const json = await res.json().catch(() => ({}));

      if (res.ok && json?.id) {
        // Update unsubscribe_token + status sent
        await supabase.from("email_campaign_recipients").update({
          status: "sent",
          sent_at: new Date().toISOString(),
          resend_email_id: json.id,
          unsubscribe_token: token,
          error_message: null,
          updated_at: new Date().toISOString(),
        }).eq("id", rec.id);
        sent++;
      } else if (res.status >= 500) {
        // Transient: retry
        const newRetry = (rec.retry_count ?? 0) + 1;
        const isFinal = newRetry >= MAX_RETRIES;
        await supabase.from("email_campaign_recipients").update({
          status: isFinal ? "error" : "pending",
          retry_count: newRetry,
          next_retry_at: isFinal ? null : new Date(Date.now() + 5 * 60_000).toISOString(),
          error_message: `5xx: ${json?.message ?? res.statusText}`,
          updated_at: new Date().toISOString(),
        }).eq("id", rec.id);
        if (isFinal) errored++; else retried++;
      } else {
        // 4xx hard error
        await supabase.from("email_campaign_recipients").update({
          status: "error",
          error_message: `${res.status}: ${json?.message ?? json?.name ?? res.statusText}`,
          updated_at: new Date().toISOString(),
        }).eq("id", rec.id);
        errored++;
      }
    } catch (e) {
      // Network/timeout: retry
      const newRetry = (rec.retry_count ?? 0) + 1;
      const isFinal = newRetry >= MAX_RETRIES;
      await supabase.from("email_campaign_recipients").update({
        status: isFinal ? "error" : "pending",
        retry_count: newRetry,
        next_retry_at: isFinal ? null : new Date(Date.now() + 5 * 60_000).toISOString(),
        error_message: `network: ${(e as Error).message}`,
        updated_at: new Date().toISOString(),
      }).eq("id", rec.id);
      if (isFinal) errored++; else retried++;
    }
  }

  // Finalize campaigns that may now be done
  for (const cid of touchedCampaigns) {
    await supabase.rpc("finalize_campaign_if_done", { p_campaign_id: cid });
  }

  return new Response(JSON.stringify({
    ok: true, processed: (locked ?? []).length, sent, errored, retried, throttled,
  }), {
    status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
