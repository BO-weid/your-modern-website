// actions-execute — exécute UNIQUEMENT des actions validées (status approved).
// Re-vérifie le rôle du validateur ET le seuil budgétaire CÔTÉ SERVEUR (défense en profondeur).
// Respecte META_DRY_RUN : en dry-run, rien n'est envoyé à Meta (juste journalisé).
import { err, json, preflight } from "../_shared/regie/http.ts";
import { getCaller, isAdmin, isMember, serviceClient } from "../_shared/regie/auth.ts";
import { getMetaAccessToken, META_DRY_RUN } from "../_shared/regie/vault.ts";
import { MetaClient } from "../_shared/meta/client.ts";
import type { WriteResult } from "../_shared/meta/types.ts";

function adAccountOf(id: string | null) {
  if (!id) return null;
  return id.startsWith("act_") ? id : `act_${id}`;
}

Deno.serve(async (req) => {
  const pf = preflight(req);
  if (pf) return pf;

  const svc = serviceClient();
  const caller = await getCaller(req, svc);
  if (!isMember(caller)) return err("Accès réservé à l'équipe marketing", 403);

  const body = await req.json().catch(() => ({}));
  const actionId: string = body.action_id ?? "";
  const decision: "approve" | "reject" = body.decision ?? "approve";
  if (!actionId) return err("action_id manquant");

  const m = svc.schema("marketing");
  const { data: action } = await m.from("pending_actions").select("*").eq("id", actionId).maybeSingle();
  if (!action) return err("Action introuvable", 404);
  if (action.status !== "proposed") return err(`Action déjà traitée (status: ${action.status})`, 409);

  // --- Autorisation serveur ---
  const { data: cfg } = await m.from("meta_config").select("*").limit(1).maybeSingle();
  const threshold = Number(cfg?.budget_threshold_eur ?? 0);
  const overThreshold = Number(action.estimated_budget_impact ?? 0) > threshold;
  // Au-delà du seuil : marketing_admin (DG) obligatoire.
  if (overThreshold && !isAdmin(caller)) {
    return err(`Impact budgétaire (${action.estimated_budget_impact}) au-delà du seuil (${threshold}) : validation par un marketing_admin requise.`, 403);
  }

  // --- Rejet ---
  if (decision === "reject") {
    await m.from("pending_actions").update({ status: "rejected", approved_by: caller.userId, decided_at: new Date().toISOString() }).eq("id", actionId);
    await m.from("audit_log").insert({ actor: caller.userId, action: "reject_action", target_type: "pending_action", target_id: actionId, before: action });
    return json({ ok: true, status: "rejected" });
  }

  // --- Approbation puis exécution ---
  await m.from("pending_actions").update({ status: "approved", approved_by: caller.userId, decided_at: new Date().toISOString() }).eq("id", actionId);

  const token = await getMetaAccessToken();
  if (!META_DRY_RUN && !token && action.type.endsWith("social_post") === false) {
    // (en dry-run, le token n'est pas requis)
  }
  const meta = new MetaClient(token ?? "");
  const p = action.payload as Record<string, unknown>;
  const adAccount = adAccountOf(cfg?.ad_account_id ?? null);

  let result: WriteResult | Record<string, unknown>;
  try {
    switch (action.type) {
      case "create_campaign":
        if (!adAccount) throw new Error("ad_account_id non configuré");
        result = await meta.createCampaign(adAccount, {
          name: p.name, objective: p.objective,
          ...(p.daily_budget_eur ? { daily_budget: Math.round(Number(p.daily_budget_eur) * 100) } : {}),
        });
        break;
      case "update_campaign_status":
        result = await meta.updateCampaignStatus(p.campaign_id as string, p.status as "ACTIVE" | "PAUSED");
        break;
      case "update_budget":
        result = await meta.updateBudget(p.object_id as string, { daily_budget: Math.round(Number(p.daily_budget_eur) * 100) });
        break;
      case "create_adset":
        if (!adAccount) throw new Error("ad_account_id non configuré");
        result = await meta.createAdset(adAccount, {
          campaign_id: p.campaign_id, name: p.name, optimization_goal: p.optimization_goal,
          ...(p.daily_budget_eur ? { daily_budget: Math.round(Number(p.daily_budget_eur) * 100) } : {}),
        });
        break;
      case "create_ad":
        if (!adAccount) throw new Error("ad_account_id non configuré");
        result = await meta.createAd(adAccount, { adset_id: p.adset_id, name: p.name, creative: p.creative_id ? { creative_id: p.creative_id } : undefined });
        break;
      case "draft_social_post": {
        const { data } = await m.from("social_posts").insert({ platform: p.platform, content: p.content, status: "draft", created_by: caller.userId }).select("id").single();
        result = { dry_run: META_DRY_RUN, social_post_id: data?.id, action: "draft" };
        break;
      }
      case "schedule_social_post": {
        const { data } = await m.from("social_posts").insert({ platform: p.platform, content: p.content, status: "scheduled", scheduled_at: p.scheduled_at, created_by: caller.userId }).select("id").single();
        if (cfg?.page_id) {
          const scheduled = Math.floor(new Date(p.scheduled_at as string).getTime() / 1000);
          result = await meta.publishPagePost(cfg.page_id, { message: p.content as string, scheduled_publish_time: scheduled });
        } else {
          result = { dry_run: META_DRY_RUN, social_post_id: data?.id, action: "scheduled_local_only", note: "page_id non configuré" };
        }
        break;
      }
      case "publish_social_post": {
        const { data } = await m.from("social_posts").insert({ platform: p.platform, content: p.content, status: "published", created_by: caller.userId }).select("id").single();
        if (p.platform === "facebook" && cfg?.page_id) {
          result = await meta.publishPagePost(cfg.page_id, { message: p.content as string });
        } else {
          result = { dry_run: META_DRY_RUN, social_post_id: data?.id, action: "publish", note: "Instagram/Facebook nécessite page_id/ig_user_id configuré" };
        }
        break;
      }
      default:
        throw new Error(`Type d'action non supporté: ${action.type}`);
    }

    const failed = (result as WriteResult).error !== undefined;
    await m.from("pending_actions").update({
      status: failed ? "failed" : "executed", executed_at: new Date().toISOString(), result,
    }).eq("id", actionId);
    await m.from("audit_log").insert({
      actor: caller.userId, action: failed ? "execute_failed" : "execute_action",
      target_type: "pending_action", target_id: actionId, before: action, after: result,
    });

    return json({ ok: !failed, status: failed ? "failed" : "executed", dry_run: META_DRY_RUN, result });
  } catch (e) {
    const errResult = { error: (e as Error).message };
    await m.from("pending_actions").update({ status: "failed", executed_at: new Date().toISOString(), result: errResult }).eq("id", actionId);
    await m.from("audit_log").insert({ actor: caller.userId, action: "execute_failed", target_type: "pending_action", target_id: actionId, before: action, after: errResult });
    return err(`Échec d'exécution: ${(e as Error).message}`, 502);
  }
});
