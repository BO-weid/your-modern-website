// Admin-only: re-execute a webhook stored in webhook_events_received.
// Body: { event_id: string } OR { provider: "tally", payload: {...} }
// Strategy: re-POST the stored body to the original webhook endpoint with
// an internal header. The target function will log a new event row.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const PROVIDER_TO_FUNCTION: Record<string, string> = {
  tally: "tally-webhook-talents",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

  try {
    // AuthZ: caller must be an admin.
    const authHeader = req.headers.get("Authorization") || "";
    const jwt = authHeader.replace(/^Bearer\s+/i, "");
    if (!jwt) return json(401, { error: "Missing Authorization" });
    const { data: userData, error: uErr } = await supabase.auth.getUser(jwt);
    if (uErr || !userData?.user) return json(401, { error: "Invalid token" });
    const { data: isAdminRow, error: aErr } = await supabase.rpc("is_admin");
    // Some projects expose is_admin() with no args using the auth context. Fallback:
    if (aErr || isAdminRow !== true) {
      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userData.user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (!roleRow) return json(403, { error: "Admin only" });
    }

    const body = await req.json();
    let provider: string;
    let payload: unknown;
    let sourceEventId: string | null = null;

    if (body.event_id) {
      const { data: evt, error } = await supabase
        .from("webhook_events_received")
        .select("id, provider, request_body, status")
        .eq("id", body.event_id)
        .single();
      if (error || !evt) return json(404, { error: "event not found" });
      provider = evt.provider;
      payload = evt.request_body;
      sourceEventId = evt.id;
    } else if (body.provider && body.payload) {
      provider = body.provider;
      payload = body.payload;
    } else {
      return json(400, { error: "Provide event_id OR { provider, payload }" });
    }

    const fnName = PROVIDER_TO_FUNCTION[provider];
    if (!fnName) return json(400, { error: `Unsupported provider: ${provider}` });

    const url = `${SUPABASE_URL}/functions/v1/${fnName}`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // The target function uses service role internally; no auth needed (verify_jwt=false).
        "X-Replay-Source": sourceEventId ?? "manual",
      },
      body: JSON.stringify(payload),
    });
    const text = await res.text();

    // Mark source event as replayed (best-effort)
    if (sourceEventId) {
      await supabase
        .from("webhook_events_received")
        .update({
          retry_count: (await supabase
            .from("webhook_events_received")
            .select("retry_count")
            .eq("id", sourceEventId)
            .single()).data?.retry_count + 1 || 1,
          last_retry_at: new Date().toISOString(),
        })
        .eq("id", sourceEventId);
    }

    return json(200, { ok: res.ok, status: res.status, response: safeParse(text) });
  } catch (e: any) {
    console.error("replay-webhook-event error:", e);
    return json(500, { error: e?.message ?? String(e) });
  }
});

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function safeParse(s: string) {
  try { return JSON.parse(s); } catch { return s.slice(0, 2000); }
}
