// @ts-nocheck
//
// send-campaign — déclenche l'enqueue d'une campagne de masse.
//
// IMPORTANT — NE PAS REVENIR AU CONNECTOR GATEWAY LOVABLE.
// On appelle directement https://api.resend.com avec RESEND_API_KEY (secret Supabase),
// par cohérence avec toutes les autres edge functions Resend du projet.
// Voir send-campaign-test/index.ts pour le détail des raisons.
//
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const RESEND_API = "https://api.resend.com";
const VERIFIED_DOMAIN = "weid.education";
const RESEND_FREE_QUOTA_MONTHLY = 3000;

async function checkResendDomain(apiKey: string): Promise<{ ok: boolean; reason?: string }> {
  try {
    const res = await fetch(`${RESEND_API}/domains`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) {
      const txt = await res.text();
      return { ok: false, reason: `Resend /domains a renvoyé ${res.status}: ${txt.slice(0, 200)}` };
    }
    const json = await res.json();
    const domains = json?.data ?? json ?? [];
    const dom = (Array.isArray(domains) ? domains : []).find((d: any) =>
      (d.name ?? "").toLowerCase() === VERIFIED_DOMAIN
    );
    if (!dom) return { ok: false, reason: `Domaine ${VERIFIED_DOMAIN} introuvable côté Resend` };
    if ((dom.status ?? "").toLowerCase() !== "verified") {
      return { ok: false, reason: `Domaine ${VERIFIED_DOMAIN} non vérifié (statut: ${dom.status})` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: `Health check Resend impossible : ${(e as Error).message}` };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "missing_auth" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Auth: verify JWT
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "invalid_token" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Service client for admin check + RPC
    const supabase = createClient(supabaseUrl, serviceKey);
    const { data: roleRows } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRows) {
      return new Response(JSON.stringify({ error: "forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const campaignId = body?.campaign_id;
    if (!campaignId || typeof campaignId !== "string") {
      return new Response(JSON.stringify({ error: "campaign_id requis" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Optionnel : cadence d'envoi (emails/minute) et planification.
    const throttlePerMinute = Number.isFinite(body?.throttle_per_minute)
      ? Math.max(1, Math.min(1000, Math.floor(body.throttle_per_minute)))
      : null;
    // send_interval_seconds : si défini, override throttle_per_minute pour cadences ultra-lentes
    // (ex. 1 mail toutes les 2 min). 0 ou null = pas d'intervalle, on retombe sur throttle_per_minute.
    const sendIntervalSeconds = Number.isFinite(body?.send_interval_seconds) && body.send_interval_seconds > 0
      ? Math.max(1, Math.min(86400, Math.floor(body.send_interval_seconds)))
      : null;
    const scheduledAtRaw = body?.scheduled_at;
    let scheduledAt: Date | null = null;
    if (scheduledAtRaw) {
      const d = new Date(scheduledAtRaw);
      if (isNaN(d.getTime())) {
        return new Response(JSON.stringify({ error: "scheduled_at_invalid" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      scheduledAt = d;
    }

    // Persiste la cadence si fournie (avant tout enqueue, pour qu'elle s'applique).
    if (throttlePerMinute !== null || scheduledAt !== null || sendIntervalSeconds !== null) {
      const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (throttlePerMinute !== null) patch.throttle_per_minute = throttlePerMinute;
      if (scheduledAt !== null) patch.scheduled_at = scheduledAt.toISOString();
      // On écrit toujours send_interval_seconds (même à null) pour pouvoir le désactiver.
      patch.send_interval_seconds = sendIntervalSeconds;
      await supabase.from("email_campaigns").update(patch).eq("id", campaignId);
    }

    // Si planification future : on marque "scheduled" et on n'enqueue pas maintenant.
    // Le cron process-campaign-batch s'occupe d'enqueue à l'heure prévue.
    if (scheduledAt && scheduledAt.getTime() > Date.now() + 30_000) {
      await supabase
        .from("email_campaigns")
        .update({ status: "scheduled", updated_at: new Date().toISOString() })
        .eq("id", campaignId);
      return new Response(JSON.stringify({
        ok: true,
        scheduled: true,
        scheduled_at: scheduledAt.toISOString(),
        throttle_per_minute: throttlePerMinute,
        campaign_id: campaignId,
      }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Health check Resend
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) {
      return new Response(JSON.stringify({ error: "resend_not_configured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const dom = await checkResendDomain(resendKey);
    if (!dom.ok) {
      return new Response(JSON.stringify({ error: "resend_domain_check_failed", reason: dom.reason }), {
        status: 412, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Quota check (best-effort): count messages sent this month from email_campaign_recipients
    const monthStart = new Date();
    monthStart.setUTCDate(1);
    monthStart.setUTCHours(0, 0, 0, 0);
    const { count: monthCount } = await supabase
      .from("email_campaign_recipients")
      .select("id", { count: "exact", head: true })
      .gte("sent_at", monthStart.toISOString())
      .eq("status", "sent");
    if ((monthCount ?? 0) >= RESEND_FREE_QUOTA_MONTHLY) {
      return new Response(JSON.stringify({
        error: "resend_quota_exceeded",
        reason: `${monthCount}/${RESEND_FREE_QUOTA_MONTHLY} mails déjà envoyés ce mois`,
      }), {
        status: 412, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }


    // Enqueue — use the user-authenticated client so is_admin()/auth.uid()
    // inside the SECURITY DEFINER function resolves correctly.
    const { data: result, error: rpcErr } = await userClient.rpc("enqueue_campaign_recipients", {
      p_campaign_id: campaignId,
    });
    if (rpcErr) {
      const msg = rpcErr.message ?? String(rpcErr);
      let code = 400;
      if (msg.includes("campaign_already_dispatched")) code = 409;
      if (msg.includes("campaign_too_large")) code = 413;
      return new Response(JSON.stringify({ error: "enqueue_failed", reason: msg }), {
        status: code, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({
      ok: true,
      queued: result?.inserted ?? 0,
      total: result?.total ?? 0,
      campaign_id: campaignId,
      monthly_quota_used: monthCount,
    }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "internal_error", reason: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
