// agent-chat — l'agent lit les données Meta en direct (depuis le cache) et PROPOSE
// des actions. Il n'écrit JAMAIS vers Meta : les outils d'écriture créent des lignes
// dans marketing.pending_actions (status 'proposed') à valider par un humain.
import { corsHeaders, err, json, preflight } from "../_shared/regie/http.ts";
import { getCaller, isMember, serviceClient } from "../_shared/regie/auth.ts";
import { META_DRY_RUN } from "../_shared/regie/vault.ts";
import { callClaude, type ClaudeMessage } from "../_shared/anthropic/client.ts";
import { anthropicToolDefs, isWriteTool, SYSTEM_PROMPT } from "../_shared/anthropic/tools.ts";
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

const MAX_TOOL_LOOPS = 5;

// Mappe un outil d'écriture vers (action_type, impact budgétaire estimé).
function toPendingAction(name: string, input: Record<string, unknown>) {
  const budget = Number(input.daily_budget_eur ?? 0) || 0;
  return {
    type: name,
    payload: input,
    rationale: (input.rationale as string) ?? null,
    estimated_budget_impact: budget,
  };
}

// Exécute un outil de LECTURE contre le cache local (service_role).
async function runReadTool(svc: SupabaseClient, name: string, input: Record<string, unknown>): Promise<unknown> {
  const m = svc.schema("marketing");
  switch (name) {
    case "list_campaigns": {
      const { data } = await m.from("campaigns_cache").select("id,name,status,objective,daily_budget,synced_at");
      return { campaigns: data ?? [], source: "cache_local" };
    }
    case "get_campaign_insights": {
      const { data } = await m.from("insights_cache").select("*").eq("object_id", input.campaign_id)
        .order("date_start", { ascending: false });
      return { insights: data ?? [], source: "cache_local", note: data?.length ? `donnée du ${data[0].fetched_at}` : "aucune donnée en cache" };
    }
    case "get_account_status": {
      const { data } = await m.from("meta_config").select("ad_account_id,currency,budget_threshold_eur").limit(1).maybeSingle();
      return { account: data ?? null, source: "cache_local" };
    }
    case "list_adsets": {
      const { data } = await m.from("adsets_cache").select("*").eq("campaign_id", input.campaign_id);
      return { adsets: data ?? [] };
    }
    case "list_ads": {
      const { data } = await m.from("ads_cache").select("*").eq("adset_id", input.adset_id);
      return { ads: data ?? [] };
    }
    case "list_social_posts": {
      const { data } = await m.from("social_posts").select("id,platform,content,status,scheduled_at");
      return { posts: data ?? [] };
    }
    default:
      return { error: `outil inconnu: ${name}` };
  }
}

Deno.serve(async (req) => {
  const pf = preflight(req);
  if (pf) return pf;

  const svc = serviceClient();
  const caller = await getCaller(req, svc);
  if (!isMember(caller)) return err("Accès réservé à l'équipe marketing", 403);

  const body = await req.json().catch(() => ({}));
  const userMessage: string = body.message ?? "";
  let conversationId: string | null = body.conversation_id ?? null;
  if (!userMessage.trim()) return err("Message vide");

  const m = svc.schema("marketing");

  // Conversation (créée au nom de l'appelant pour que la RLS la lui laisse lire)
  if (!conversationId) {
    const { data: conv, error } = await m.from("agent_conversations")
      .insert({ created_by: caller.userId, title: userMessage.slice(0, 60) }).select("id").single();
    if (error) return err(`Création conversation: ${error.message}`, 500);
    conversationId = conv.id;
  }
  await m.from("agent_messages").insert({ conversation_id: conversationId, role: "user", content: { text: userMessage } });

  // Historique (texte uniquement) → messages Claude
  const { data: hist } = await m.from("agent_messages").select("role,content")
    .eq("conversation_id", conversationId).order("created_at", { ascending: true });
  const messages: ClaudeMessage[] = (hist ?? [])
    .filter((h) => h.role === "user" || h.role === "assistant")
    .map((h) => ({ role: h.role as "user" | "assistant", content: (h.content as { text: string }).text ?? "" }));

  // Contexte dynamique : cache campagnes + seuils
  const { data: campaigns } = await m.from("campaigns_cache").select("id,name,status,daily_budget,synced_at").limit(50);
  const { data: cfg } = await m.from("meta_config").select("budget_threshold_eur,currency").limit(1).maybeSingle();
  const system = `${SYSTEM_PROMPT}

Contexte (cache local) :
- Campagnes en cache : ${JSON.stringify(campaigns ?? [])}
- Seuil de validation budgétaire (au-delà = validation DG) : ${cfg?.budget_threshold_eur ?? 0} ${cfg?.currency ?? "EUR"}
- Mode DRY_RUN : ${META_DRY_RUN ? "ACTIF (aucune écriture réelle vers Meta)" : "DÉSACTIVÉ"}`;

  const proposals: Array<Record<string, unknown>> = [];
  let finalText = "";

  try {
    for (let loop = 0; loop < MAX_TOOL_LOOPS; loop++) {
      const resp = await callClaude({ system, messages, tools: anthropicToolDefs() });

      // collecte le texte
      finalText = resp.content.filter((b) => b.type === "text").map((b) => (b as { text: string }).text).join("\n").trim();

      const toolUses = resp.content.filter((b) => b.type === "tool_use") as Array<
        { type: "tool_use"; id: string; name: string; input: Record<string, unknown> }
      >;
      if (resp.stop_reason !== "tool_use" || toolUses.length === 0) break;

      // rejoue le tour assistant tel quel (obligatoire pour la boucle tool-use)
      messages.push({ role: "assistant", content: resp.content });

      const toolResults: unknown[] = [];
      for (const tu of toolUses) {
        if (isWriteTool(tu.name)) {
          // PROPOSITION → pending_actions (jamais d'exécution ici)
          const pa = toPendingAction(tu.name, tu.input);
          const { data: row } = await m.from("pending_actions").insert({
            ...pa, status: "proposed", proposed_by: null, conversation_id: conversationId,
          }).select("id,type,estimated_budget_impact,rationale,payload,status").single();
          if (row) proposals.push(row);
          toolResults.push({
            type: "tool_result", tool_use_id: tu.id,
            content: `Proposition enregistrée (id ${row?.id}). En attente de validation humaine. NE PAS considérer l'action comme exécutée.`,
          });
        } else {
          const result = await runReadTool(svc, tu.name, tu.input);
          toolResults.push({ type: "tool_result", tool_use_id: tu.id, content: JSON.stringify(result) });
        }
      }
      messages.push({ role: "user", content: toolResults });
    }

    await m.from("agent_messages").insert({
      conversation_id: conversationId, role: "assistant",
      content: { text: finalText, proposals: proposals.map((p) => p.id) },
    });

    return json({ conversation_id: conversationId, reply: finalText, proposals, dry_run: META_DRY_RUN });
  } catch (e) {
    return err(`Agent: ${(e as Error).message}`, 502);
  }
});
