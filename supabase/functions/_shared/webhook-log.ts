// Helper: log inbound webhook reception + alert Slack on failure.
// Usage:
//   const evt = await logWebhookReceived(supabase, "tally", "FORM_RESPONSE", req, body);
//   try { ... ; await markWebhookProcessed(supabase, evt.id, processedRecordId); }
//   catch (e) { await markWebhookFailed(supabase, evt.id, "tally", e); throw e; }

type SupabaseLike = {
  from: (table: string) => {
    insert: (rows: any) => { select: (cols?: string) => { single: () => Promise<{ data: any; error: any }> } };
    update: (patch: any) => { eq: (col: string, val: any) => Promise<{ error: any }> };
  };
};

export async function logWebhookReceived(
  supabase: SupabaseLike,
  provider: string,
  eventType: string | null,
  req: Request,
  body: unknown,
): Promise<{ id: string | null }> {
  try {
    const headers: Record<string, string> = {};
    req.headers.forEach((v, k) => {
      const lk = k.toLowerCase();
      // Skip noisy/auth headers
      if (["authorization", "cookie", "apikey", "x-supabase-auth"].includes(lk)) return;
      headers[lk] = v;
    });
    const safeBody = typeof body === "string" ? { raw: body.slice(0, 50_000) } : body;
    const { data, error } = await supabase
      .from("webhook_events_received")
      .insert({
        provider,
        event_type: eventType,
        status: "received",
        request_headers: headers,
        request_body: safeBody,
      })
      .select("id")
      .single();
    if (error) {
      console.error("logWebhookReceived insert error:", error);
      return { id: null };
    }
    return { id: data?.id ?? null };
  } catch (e) {
    console.error("logWebhookReceived exception:", e);
    return { id: null };
  }
}

export async function markWebhookProcessed(
  supabase: SupabaseLike,
  eventId: string | null,
  processedRecordId?: string | null,
) {
  if (!eventId) return;
  await supabase
    .from("webhook_events_received")
    .update({ status: "processed", processed_record_id: processedRecordId ?? null })
    .eq("id", eventId);
}

export async function markWebhookFailed(
  supabase: SupabaseLike,
  eventId: string | null,
  provider: string,
  err: unknown,
) {
  const msg = (err instanceof Error ? err.message : String(err)).slice(0, 2000);
  if (eventId) {
    await supabase
      .from("webhook_events_received")
      .update({ status: "failed", error_message: msg })
      .eq("id", eventId);
  }
  // Best-effort Slack alert (general channel)
  try {
    const url = Deno.env.get("SLACK_WEBHOOK_GENERAL");
    if (url) {
      await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `:rotating_light: Webhook *${provider}* a échoué\n\`\`\`${msg}\`\`\`\nevent_id: \`${eventId ?? "n/a"}\``,
        }),
      });
    }
  } catch (e) {
    console.error("Slack alert failed:", e);
  }
}
