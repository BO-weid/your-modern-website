// Weekly: generate ~10 blog topic proposals (SEO + AI-SEO/GEO) via Claude,
// store them as pending proposals, and post a digest to Slack #reporting.
// Triggered by pg_cron (see migration 20260624120000_blog_stats_and_topics.sql).

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { generateJSON } from "../_shared/anthropic.ts";
import { sendSlackDigest } from "../_shared/slack-digest.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Topic {
  kind: "seo" | "ai_seo";
  title: string;
  suggested_slug: string;
  rationale: string;
  target_query: string;
  formation_tags: string[];
}

const TOPICS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    topics: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          kind: { type: "string", enum: ["seo", "ai_seo"] },
          title: { type: "string" },
          suggested_slug: { type: "string" },
          rationale: { type: "string" },
          target_query: { type: "string" },
          formation_tags: { type: "array", items: { type: "string" } },
        },
        required: ["kind", "title", "suggested_slug", "rationale", "target_query", "formation_tags"],
      },
    },
  },
  required: ["topics"],
};

// Monday (UTC) of the current week, as YYYY-MM-DD.
function mondayOfThisWeek(): string {
  const now = new Date();
  const day = now.getUTCDay(); // 0=Sun..6=Sat
  const diff = (day === 0 ? -6 : 1) - day; // shift back to Monday
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + diff));
  return monday.toISOString().slice(0, 10);
}

const SYSTEM = `Tu es un stratège SEO et "GEO" (Generative Engine Optimization) pour WeiD Education, un établissement français de classes préparatoires aux grandes écoles (prépa ECG, prépa MPSI/PCSI/scientifique, et programme School Talents pour sportifs/artistes de haut niveau) basé à Paris.

Tu proposes des sujets d'articles de blog en français. Deux familles :
- "seo" : sujets ciblant des requêtes Google à fort potentiel (intention de recherche claire, volume plausible) sur la prépa, les concours, l'orientation post-bac.
- "ai_seo" : sujets pensés pour être cités par les assistants IA / LLM (ChatGPT, Claude, Gemini, Perplexity) quand un lycéen ou un parent pose une question sur les classes préparatoires. Questions naturelles, comparatifs, définitions, "comment choisir", critères de décision — le genre de contenu qu'un LLM cite comme source de référence.

Contraintes : titres précis et non génériques ; éviter tout doublon avec les articles existants fournis ; rationale concis (1-2 phrases) expliquant l'intérêt SEO/GEO ; target_query = la requête/question cible exacte ; suggested_slug en kebab-case sans accents ; formation_tags parmi: prepa-ecg, prepa-mpsi, prepa-pcsi, prepa-scientifique, school-talents (0 à 2 pertinents).`;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Existing titles/slugs to avoid duplicates.
    const { data: existing } = await supabase
      .from("blog_posts")
      .select("title, slug")
      .order("created_at", { ascending: false })
      .limit(400);

    const existingList = (existing ?? [])
      .map((p: { title: string; slug: string }) => `- ${p.title} (${p.slug})`)
      .join("\n");

    const prompt = `Propose EXACTEMENT 10 sujets d'articles : 5 de type "seo" et 5 de type "ai_seo".

Articles déjà publiés/en cours (À NE PAS reproposer, ni en doublon thématique proche) :
${existingList || "(aucun)"}

Réponds via le schéma JSON imposé.`;

    const result = await generateJSON<{ topics: Topic[] }>({
      system: SYSTEM,
      prompt,
      schema: TOPICS_SCHEMA,
      maxTokens: 8000,
    });

    const weekOf = mondayOfThisWeek();
    const rows = (result.topics ?? []).map((t) => ({
      week_of: weekOf,
      kind: t.kind,
      title: t.title,
      suggested_slug: t.suggested_slug,
      rationale: t.rationale,
      target_query: t.target_query,
      formation_tags: Array.isArray(t.formation_tags) ? t.formation_tags : [],
      status: "pending",
    }));

    if (rows.length === 0) throw new Error("Model returned no topics");

    const { error: insertError } = await supabase.from("blog_topic_proposals").insert(rows);
    if (insertError) throw insertError;

    // Slack digest to #reporting.
    const items = rows.map((r) => {
      const badge = r.kind === "seo" ? "🔍 SEO" : "🤖 AI-SEO";
      return `• *${badge}* — ${r.title}\n   _cible : ${r.target_query}_`;
    });
    await sendSlackDigest({
      webhookUrl: Deno.env.get("SLACK_WEBHOOK_REPORTING") || Deno.env.get("SLACK_WEBHOOK_GENERAL"),
      headerText: `📝 ${rows.length} sujets d'articles à valider`,
      introMrkdwn: `Propositions de la semaine du ${weekOf}. À valider dans <https://weid.education/admin/blog|l'espace admin → Blog → Propositions>.`,
      items,
      contextMrkdwn: `WeiD Education · SEO & AI-SEO`,
    });

    console.log(`[generate-blog-topics] week=${weekOf} inserted=${rows.length}`);
    return new Response(
      JSON.stringify({ ok: true, week_of: weekOf, inserted: rows.length }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("[generate-blog-topics] error:", error);
    return new Response(
      JSON.stringify({ ok: false, error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
};

serve(handler);
