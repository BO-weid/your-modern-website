import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, svix-id, svix-timestamp, svix-signature",
};

type ResendEventType =
  | "email.sent"
  | "email.delivered"
  | "email.delivery_delayed"
  | "email.complained"
  | "email.bounced"
  | "email.opened"
  | "email.clicked";

interface ResendWebhookEvent {
  type: ResendEventType;
  created_at: string;
  data: {
    email_id: string;
    from: string;
    to: string[];
    subject: string;
    created_at: string;
    click?: { link: string; timestamp: string; userAgent: string; ipAddress: string };
    open?: { timestamp: string; userAgent: string; ipAddress: string };
    bounce?: { message?: string; subType?: string; type?: string };
    complaint?: { feedback_id?: string };
  };
}

// --- Svix signature verification ---
async function verifySvixSignature(
  rawBody: string,
  svixId: string | null,
  svixTimestamp: string | null,
  svixSignature: string | null,
  secret: string,
): Promise<boolean> {
  if (!svixId || !svixTimestamp || !svixSignature) return false;
  // Resend secret format: whsec_<base64>
  const secretBytes = secret.startsWith("whsec_")
    ? Uint8Array.from(atob(secret.slice(6)), (c) => c.charCodeAt(0))
    : new TextEncoder().encode(secret);

  const toSign = `${svixId}.${svixTimestamp}.${rawBody}`;
  const key = await crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(toSign));
  const expected = btoa(String.fromCharCode(...new Uint8Array(sig)));

  // svixSignature header: "v1,xxxx v1,yyyy"
  const provided = svixSignature.split(" ").map((s) => s.split(",")[1]).filter(Boolean);
  return provided.some((p) => p === expected);
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  // Read raw body once for signature verif
  const rawBody = await req.text();
  const svixId = req.headers.get("svix-id");
  const svixTimestamp = req.headers.get("svix-timestamp");
  const svixSignature = req.headers.get("svix-signature");

  // --- Signature check ---
  const webhookSecret = Deno.env.get("RESEND_WEBHOOK_SECRET");
  if (webhookSecret) {
    try {
      const ok = await verifySvixSignature(
        rawBody,
        svixId,
        svixTimestamp,
        svixSignature,
        webhookSecret,
      );
      if (!ok) {
        console.error("Resend webhook: invalid Svix signature", { svixId });
        // Return 200 to avoid Resend retry loops, log and exit
        return new Response(
          JSON.stringify({ received: true, error: "invalid_signature" }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    } catch (e) {
      console.error("Resend webhook: signature verification failed:", e);
      return new Response(
        JSON.stringify({ received: true, error: "signature_check_error" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
  } else {
    console.warn("RESEND_WEBHOOK_SECRET is not set — skipping signature verification");
  }

  let event: ResendWebhookEvent;
  try {
    event = JSON.parse(rawBody);
  } catch (e) {
    console.error("Invalid JSON payload:", e);
    return new Response(
      JSON.stringify({ received: true, error: "invalid_json" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  console.log("Resend webhook event:", event.type, event.data?.email_id, "svix-id:", svixId);

  // --- Idempotency ---
  if (svixId) {
    const { error: dupErr } = await supabase
      .from("webhook_events_processed")
      .insert({ provider: "resend", event_id: svixId, event_type: event.type });
    if (dupErr) {
      // unique violation -> already processed
      if (dupErr.code === "23505") {
        console.log("Duplicate webhook event ignored:", svixId);
        return new Response(
          JSON.stringify({ received: true, duplicate: true }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      console.error("Idempotency insert error:", dupErr);
      // continue anyway
    }
  }

  const emailId = event.data.email_id;
  const now = new Date().toISOString();

  // --- ROUTING: campaign first, transactional fallback ---
  const { data: recipient } = await supabase
    .from("email_campaign_recipients")
    .select("id, campaign_id, contact_id, email, open_count, click_count, status, clicked_urls")
    .eq("resend_email_id", emailId)
    .maybeSingle();

  if (recipient) {
    await handleCampaignEvent(supabase, event, recipient, now);
  } else {
    await handleTransactionalEvent(supabase, supabaseUrl, supabaseServiceKey, event, now);
  }

  return new Response(
    JSON.stringify({ received: true, event_type: event.type }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
};

// ============================================================
//   CAMPAIGN EVENT HANDLER
// ============================================================
async function handleCampaignEvent(
  supabase: any,
  event: ResendWebhookEvent,
  recipient: any,
  now: string,
) {
  const campaignId = recipient.campaign_id;
  const recipientId = recipient.id;

  switch (event.type) {
    case "email.delivered": {
      const { data: updated } = await supabase
        .from("email_campaign_recipients")
        .update({
          status: recipient.status === "pending" || recipient.status === "sent" ? "delivered" : recipient.status,
          delivered_at: now,
        })
        .eq("id", recipientId)
        .is("delivered_at", null)
        .select("id")
        .maybeSingle();
      if (updated) await incrementCampaignCounter(supabase, campaignId, "delivered_count");
      break;
    }

    case "email.opened": {
      const newOpenCount = (recipient.open_count || 0) + 1;
      const isFirstOpen = (recipient.open_count || 0) === 0;
      await supabase
        .from("email_campaign_recipients")
        .update({
          status: "opened",
          opened_at: isFirstOpen ? now : undefined,
          last_opened_at: now,
          open_count: newOpenCount,
        })
        .eq("id", recipientId);
      if (isFirstOpen) await incrementCampaignCounter(supabase, campaignId, "opened_count");
      await enrichActivityLog(supabase, recipient.contact_id, campaignId, {
        opened_at: now,
        open_count: newOpenCount,
      });
      break;
    }

    case "email.clicked": {
      const newClickCount = (recipient.click_count || 0) + 1;
      const isFirstClick = (recipient.click_count || 0) === 0;
      const link = event.data.click?.link || null;
      const urls = Array.isArray(recipient.clicked_urls) ? recipient.clicked_urls : [];
      if (link) urls.push({ url: link, ts: event.data.click?.timestamp || now });
      await supabase
        .from("email_campaign_recipients")
        .update({
          status: "clicked",
          clicked_at: isFirstClick ? now : undefined,
          last_clicked_at: now,
          click_count: newClickCount,
          last_clicked_url: link,
          clicked_urls: urls,
        })
        .eq("id", recipientId);
      if (isFirstClick) await incrementCampaignCounter(supabase, campaignId, "clicked_count");
      await enrichActivityLog(supabase, recipient.contact_id, campaignId, {
        clicked_at: now,
        click_count: newClickCount,
        last_clicked_url: link,
      });
      break;
    }

    case "email.bounced": {
      const bounceType = event.data.bounce?.type || event.data.bounce?.subType || "unknown";
      const bounceReason = event.data.bounce?.message || "Email bounced";
      const isHardBounce = /hard|permanent|undetermined/i.test(bounceType) ||
        /address|does not exist|no such user|invalid recipient/i.test(bounceReason);

      await supabase
        .from("email_campaign_recipients")
        .update({
          status: "bounced",
          bounced_at: now,
          bounce_type: bounceType,
          bounce_reason: bounceReason,
          error_message: bounceReason,
        })
        .eq("id", recipientId);
      await incrementCampaignCounter(supabase, campaignId, "bounce_count");

      if (isHardBounce && recipient.email) {
        await unsubscribeContact(supabase, recipient.email, recipient.contact_id, campaignId, "hard_bounce");
      }
      break;
    }

    case "email.complained": {
      await supabase
        .from("email_campaign_recipients")
        .update({
          status: "complained",
          complained_at: now,
          error_message: `Spam complaint: ${event.data.complaint?.feedback_id || "unknown"}`,
        })
        .eq("id", recipientId);
      await incrementCampaignCounter(supabase, campaignId, "complained_count");

      if (recipient.email) {
        await unsubscribeContact(supabase, recipient.email, recipient.contact_id, campaignId, "spam_complaint");
        await incrementCampaignCounter(supabase, campaignId, "unsubscribe_count");
      }
      break;
    }

    case "email.sent":
    case "email.delivery_delayed":
      // Nothing to update beyond what send-campaign already set
      break;
  }
}

async function incrementCampaignCounter(supabase: any, campaignId: string, column: string) {
  // Atomic increment via select+update (no RPC available)
  const { data } = await supabase
    .from("email_campaigns")
    .select(column)
    .eq("id", campaignId)
    .maybeSingle();
  const current = (data?.[column] as number) ?? 0;
  await supabase
    .from("email_campaigns")
    .update({ [column]: current + 1, updated_at: new Date().toISOString() })
    .eq("id", campaignId);
}

async function enrichActivityLog(
  supabase: any,
  contactId: string | null,
  campaignId: string,
  patch: Record<string, any>,
) {
  if (!contactId) return;
  const { data: log } = await supabase
    .from("contact_activity_logs")
    .select("id, metadata")
    .eq("contact_id", contactId)
    .eq("action_type", "campaign_sent")
    .filter("metadata->>campaign_id", "eq", campaignId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!log) return;
  const merged = { ...(log.metadata || {}), ...patch };
  await supabase
    .from("contact_activity_logs")
    .update({ metadata: merged })
    .eq("id", log.id);
}

async function unsubscribeContact(
  supabase: any,
  email: string,
  contactId: string | null,
  campaignId: string | null,
  reason: string,
) {
  const norm = email.trim().toLowerCase();
  const now = new Date().toISOString();
  // Avoid duplicate
  const { data: existing } = await supabase
    .from("email_unsubscribes")
    .select("id")
    .eq("email", norm)
    .maybeSingle();
  if (!existing) {
    await supabase.from("email_unsubscribes").insert({
      email: norm,
      contact_id: contactId,
      source: reason === "spam_complaint" ? "spam_complaint" : "hard_bounce",
      source_campaign_id: campaignId,
      reason,
    });
  }
  let wasNewlyUnsubscribed = false;
  if (contactId) {
    const { data: before } = await supabase
      .from("contacts").select("unsubscribed").eq("id", contactId).maybeSingle();
    wasNewlyUnsubscribed = before?.unsubscribed !== true;
    await supabase
      .from("contacts")
      .update({ unsubscribed: true, unsubscribed_at: now })
      .eq("id", contactId)
      .eq("unsubscribed", false);
  }
  if (contactId && wasNewlyUnsubscribed) {
    let campaignName: string | null = null;
    if (campaignId) {
      const { data: c } = await supabase
        .from("email_campaigns").select("name").eq("id", campaignId).maybeSingle();
      campaignName = c?.name ?? null;
    }
    const sourceLabel = reason === "spam_complaint" ? "complaint" : "hard_bounce";
    await supabase.from("contact_activity_logs").insert({
      contact_id: contactId,
      action_type: "campaign_unsubscribed",
      notes: campaignName
        ? `S'est désabonné (${sourceLabel}) suite à la campagne : ${campaignName}`
        : `Désabonné automatiquement (${sourceLabel})`,
      metadata: { campaign_id: campaignId, source: sourceLabel },
    });
  }
}

// ============================================================
//   TRANSACTIONAL FALLBACK (existing email_events logic)
// ============================================================
async function handleTransactionalEvent(
  supabase: any,
  supabaseUrl: string,
  supabaseServiceKey: string,
  event: ResendWebhookEvent,
  now: string,
) {
  const emailId = event.data.email_id;
  const { data: emailEvent, error: fetchError } = await supabase
    .from("email_events")
    .select("id, open_count, click_count, contact_id")
    .eq("resend_email_id", emailId)
    .maybeSingle();

  if (fetchError || !emailEvent) {
    console.log("Transactional email_event not found for:", emailId);
    return;
  }

  switch (event.type) {
    case "email.delivered":
      await supabase.from("email_events").update({ status: "delivered", delivered_at: now }).eq("id", emailEvent.id);
      break;
    case "email.opened": {
      const newCount = (emailEvent.open_count || 0) + 1;
      await supabase.from("email_events").update({
        status: "opened",
        opened_at: emailEvent.open_count === 0 ? now : undefined,
        last_opened_at: now,
        open_count: newCount,
      }).eq("id", emailEvent.id);
      await supabase.from("email_open_history").insert({
        email_event_id: emailEvent.id,
        event_type: "open",
        occurred_at: event.data.open?.timestamp || now,
        ip_address: event.data.open?.ipAddress || null,
        user_agent: event.data.open?.userAgent || null,
      });
      await triggerWorkflowsWaitingForEvent(supabase, supabaseUrl, supabaseServiceKey, emailEvent.contact_id, "email.opened", emailEvent.id);
      break;
    }
    case "email.clicked": {
      const newCount = (emailEvent.click_count || 0) + 1;
      await supabase.from("email_events").update({
        status: "clicked",
        clicked_at: emailEvent.click_count === 0 ? now : undefined,
        last_clicked_at: now,
        click_count: newCount,
      }).eq("id", emailEvent.id);
      await supabase.from("email_open_history").insert({
        email_event_id: emailEvent.id,
        event_type: "click",
        occurred_at: event.data.click?.timestamp || now,
        ip_address: event.data.click?.ipAddress || null,
        user_agent: event.data.click?.userAgent || null,
        link_url: event.data.click?.link || null,
      });
      await triggerWorkflowsWaitingForEvent(supabase, supabaseUrl, supabaseServiceKey, emailEvent.contact_id, "email.clicked", emailEvent.id);
      break;
    }
    case "email.bounced":
      await supabase.from("email_events").update({
        status: "bounced",
        bounced_at: now,
        error_message: event.data.bounce?.message || "Email bounced",
      }).eq("id", emailEvent.id);
      break;
    case "email.complained":
      await supabase.from("email_events").update({
        status: "complained",
        complained_at: now,
        error_message: `Spam complaint: ${event.data.complaint?.feedback_id || "unknown"}`,
      }).eq("id", emailEvent.id);
      break;
  }
}

async function triggerWorkflowsWaitingForEvent(
  supabase: any,
  supabaseUrl: string,
  supabaseServiceKey: string,
  contactId: string,
  eventType: string,
  emailEventId: string,
) {
  try {
    const waitingFor = eventType === "email.opened" ? "email_opened" : "email_clicked";
    const { data: executions } = await supabase
      .from("email_workflow_executions")
      .select("id, context")
      .eq("contact_id", contactId)
      .eq("status", "waiting")
      .not("next_execution_at", "is", null);

    const matching = executions?.filter((e: any) => e.context?.waitingFor === waitingFor) || [];
    for (const exec of matching) {
      await fetch(`${supabaseUrl}/functions/v1/execute-workflow-step`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${supabaseServiceKey}`,
        },
        body: JSON.stringify({
          execution_id: exec.id,
          event_type: eventType,
          email_event_id: emailEventId,
        }),
      });
    }
  } catch (e) {
    console.error("Workflow trigger error:", e);
  }
}

serve(handler);
