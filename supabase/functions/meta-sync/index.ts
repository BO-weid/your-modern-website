// meta-sync — rafraîchit le cache local des campagnes Meta + leurs insights.
// Lecture seule côté Meta. Requiert un rôle marketing (membre minimum).
import { corsHeaders, err, json, preflight } from "../_shared/regie/http.ts";
import { getCaller, isMember, serviceClient } from "../_shared/regie/auth.ts";
import { getMetaAccessToken } from "../_shared/regie/vault.ts";
import { MetaClient } from "../_shared/meta/client.ts";

Deno.serve(async (req) => {
  const pf = preflight(req);
  if (pf) return pf;

  const svc = serviceClient();
  const caller = await getCaller(req, svc);
  if (!isMember(caller)) return err("Accès réservé à l'équipe marketing", 403);

  // Config (ad_account_id) — non sensible
  const { data: config } = await svc.schema("marketing").from("meta_config").select("*").limit(1).maybeSingle();
  if (!config?.ad_account_id) {
    return json({ ok: false, reason: "meta_not_configured", message: "Renseigne ad_account_id dans Réglages." });
  }

  const token = await getMetaAccessToken();
  if (!token) {
    return json({ ok: false, reason: "no_token", message: "Token Meta absent du Vault (voir SETUP.md)." });
  }

  const meta = new MetaClient(token);
  const adAccount = config.ad_account_id.startsWith("act_") ? config.ad_account_id : `act_${config.ad_account_id}`;

  try {
    const campaigns = await meta.listCampaigns(adAccount);
    const now = new Date().toISOString();

    // upsert campagnes
    if (campaigns.length) {
      await svc.schema("marketing").from("campaigns_cache").upsert(
        campaigns.map((c) => ({
          id: c.id,
          name: c.name,
          status: c.status,
          objective: c.objective ?? null,
          daily_budget: c.daily_budget ? Number(c.daily_budget) / 100 : null,
          lifetime_budget: c.lifetime_budget ? Number(c.lifetime_budget) / 100 : null,
          created_time: c.created_time ?? null,
          raw: c,
          synced_at: now,
        })),
        { onConflict: "id" },
      );
    }

    // insights par campagne (30 derniers jours)
    let insightCount = 0;
    for (const c of campaigns) {
      const rows = await meta.getInsights(c.id, "last_30d");
      for (const r of rows) {
        const conversions = (r.actions ?? []).find((a) => a.action_type === "lead")?.value;
        await svc.schema("marketing").from("insights_cache").upsert(
          {
            object_level: "campaign",
            object_id: c.id,
            date_start: r.date_start,
            date_stop: r.date_stop,
            impressions: r.impressions ? Number(r.impressions) : null,
            clicks: r.clicks ? Number(r.clicks) : null,
            spend: r.spend ? Number(r.spend) : null,
            cpm: r.cpm ? Number(r.cpm) : null,
            cpc: r.cpc ? Number(r.cpc) : null,
            ctr: r.ctr ? Number(r.ctr) : null,
            reach: r.reach ? Number(r.reach) : null,
            conversions: conversions ? Number(conversions) : null,
            raw: r,
            fetched_at: now,
          },
          { onConflict: "object_level,object_id,date_start,date_stop" },
        );
        insightCount++;
      }
    }

    await svc.schema("marketing").from("audit_log").insert({
      actor: caller.userId,
      action: "meta_sync",
      target_type: "ad_account",
      target_id: adAccount,
      after: { campaigns: campaigns.length, insights: insightCount },
    });

    return json({ ok: true, synced_at: now, campaigns: campaigns.length, insights: insightCount });
  } catch (e) {
    return err(`Échec de synchronisation Meta: ${(e as Error).message}`, 502);
  }
});
