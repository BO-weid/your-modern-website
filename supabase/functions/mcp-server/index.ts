// mcp-server (Jalon 4) — expose les MÊMES outils que l'agent via le protocole MCP
// (JSON-RPC 2.0 sur HTTP), adossé à la même table marketing.pending_actions.
// Les outils d'écriture créent des propositions à valider : aucune écriture directe vers Meta.
//
// AUTH (scaffold) : bearer token partagé via le secret MCP_BEARER_TOKEN.
// → En production, remplacer par OAuth (connecteur custom Claude). Voir SETUP.md §8.
//
// config.toml : cette fonction doit avoir verify_jwt = false (auth custom ci-dessous).
import { corsHeaders } from "../_shared/regie/http.ts";
import { serviceClient } from "../_shared/regie/auth.ts";
import { ALL_TOOLS, isWriteTool } from "../_shared/anthropic/tools.ts";
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

const rpc = (id: unknown, result: unknown) => ({ jsonrpc: "2.0", id, result });
const rpcErr = (id: unknown, code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });

async function runReadTool(svc: SupabaseClient, name: string, input: Record<string, unknown>): Promise<unknown> {
  const m = svc.schema("marketing");
  switch (name) {
    case "list_campaigns": return { campaigns: (await m.from("campaigns_cache").select("id,name,status,objective,daily_budget,synced_at")).data ?? [] };
    case "get_campaign_insights": return { insights: (await m.from("insights_cache").select("*").eq("object_id", input.campaign_id)).data ?? [] };
    case "get_account_status": return { account: (await m.from("meta_config").select("ad_account_id,currency,budget_threshold_eur").limit(1).maybeSingle()).data };
    case "list_adsets": return { adsets: (await m.from("adsets_cache").select("*").eq("campaign_id", input.campaign_id)).data ?? [] };
    case "list_ads": return { ads: (await m.from("ads_cache").select("*").eq("adset_id", input.adset_id)).data ?? [] };
    case "list_social_posts": return { posts: (await m.from("social_posts").select("id,platform,content,status,scheduled_at")).data ?? [] };
    default: return { error: `outil inconnu: ${name}` };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  // Auth bearer (scaffold — à remplacer par OAuth en prod)
  const expected = Deno.env.get("MCP_BEARER_TOKEN");
  const provided = (req.headers.get("Authorization") ?? "").replace("Bearer ", "").trim();
  if (!expected || provided !== expected) {
    return new Response(JSON.stringify(rpcErr(null, -32001, "Unauthorized")), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const msg = await req.json().catch(() => null);
  if (!msg || msg.jsonrpc !== "2.0") {
    return new Response(JSON.stringify(rpcErr(null, -32600, "Invalid Request")), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const svc = serviceClient();
  const json = (payload: unknown) => new Response(JSON.stringify(payload), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  switch (msg.method) {
    case "initialize":
      return json(rpc(msg.id, {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "weid-regie-marketing", version: "1.0.0" },
      }));

    case "tools/list":
      return json(rpc(msg.id, {
        tools: ALL_TOOLS.map((t) => ({ name: t.name, description: t.description, inputSchema: t.input_schema })),
      }));

    case "tools/call": {
      const name = msg.params?.name as string;
      const input = (msg.params?.arguments ?? {}) as Record<string, unknown>;
      const tool = ALL_TOOLS.find((t) => t.name === name);
      if (!tool) return json(rpcErr(msg.id, -32602, `Outil inconnu: ${name}`));

      if (isWriteTool(name)) {
        const budget = Number(input.daily_budget_eur ?? 0) || 0;
        const { data } = await svc.schema("marketing").from("pending_actions").insert({
          type: name, payload: input, rationale: (input.rationale as string) ?? null,
          estimated_budget_impact: budget, status: "proposed", proposed_by: null,
        }).select("id").single();
        return json(rpc(msg.id, {
          content: [{ type: "text", text: `Proposition créée (id ${data?.id}). En attente de validation humaine — aucune action exécutée.` }],
        }));
      }

      const result = await runReadTool(svc, name, input);
      return json(rpc(msg.id, { content: [{ type: "text", text: JSON.stringify(result) }] }));
    }

    default:
      return json(rpcErr(msg.id, -32601, `Méthode non supportée: ${msg.method}`));
  }
});
