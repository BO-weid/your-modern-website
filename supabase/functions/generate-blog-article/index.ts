// On validation of a topic proposal (from the admin UI), generate the full
// article via Claude and create a hidden draft blog post for human review.
// verify_jwt = true: the caller must be an authenticated admin.

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { generateJSON } from "../_shared/anthropic.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Article {
  title: string;
  slug: string;
  excerpt: string;
  meta_title: string;
  meta_description: string;
  content_markdown: string;
  tags: string[];
}

const ARTICLE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    slug: { type: "string" },
    excerpt: { type: "string" },
    meta_title: { type: "string" },
    meta_description: { type: "string" },
    content_markdown: { type: "string" },
    tags: { type: "array", items: { type: "string" } },
  },
  required: ["title", "slug", "excerpt", "meta_title", "meta_description", "content_markdown", "tags"],
};

const SYSTEM = `Tu es rédacteur senior pour WeiD Education (classes préparatoires aux grandes écoles à Paris : prépa ECG, prépa MPSI/PCSI/scientifique, School Talents pour sportifs et artistes de haut niveau).

Tu rédiges un article de blog complet, en français, factuel, utile et engageant, optimisé à la fois pour le SEO Google et pour la citation par les assistants IA (GEO).

Règles de rédaction :
- content_markdown : Markdown propre. Un seul titre H1 (#) en tête, des sections en H2 (##) et H3 (###), des listes à puces, du gras pour les points clés, et au moins un tableau Markdown quand c'est pertinent.
- Termine par une section \"## Questions fréquentes\" avec 3 à 5 questions (### Question) et leurs réponses — format idéal pour le référencement et la citation par les LLM.
- 900 à 1500 mots. Ton clair, précis, jamais survendeur. Pas d'inventions de chiffres précis non vérifiables ; rester prudent et général sur les statistiques.
- excerpt : 1-2 phrases d'accroche. meta_title : ≤ 60 caractères. meta_description : ≤ 155 caractères.
- slug : kebab-case sans accents, basé sur le slug suggéré.`;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const supabase = createClient(supabaseUrl, serviceKey);

  let proposalId: string | undefined;

  try {
    // --- Auth: caller must be an admin ---
    const authHeader = req.headers.get("Authorization") ?? "";
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: isAdmin, error: adminErr } = await userClient.rpc("is_admin");
    if (adminErr) throw adminErr;
    if (!isAdmin) {
      return new Response(JSON.stringify({ ok: false, error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: userData } = await userClient.auth.getUser();
    const userId = userData?.user?.id ?? null;

    const body = await req.json();
    proposalId = body?.proposal_id;
    if (!proposalId) throw new Error("Missing proposal_id");
    const comment = typeof body?.comment === "string" ? body.comment.trim().slice(0, 2000) : "";

    const { data: proposal, error: pErr } = await supabase
      .from("blog_topic_proposals")
      .select("*")
      .eq("id", proposalId)
      .single();
    if (pErr) throw pErr;
    if (!proposal) throw new Error("Proposal not found");

    // Mark validated.
    await supabase
      .from("blog_topic_proposals")
      .update({
        status: "validated",
        validated_at: new Date().toISOString(),
        validated_by: userId,
        validation_comment: comment || null,
      })
      .eq("id", proposalId);

    // Generate the article.
    const prompt = `Rédige l'article complet pour ce sujet validé :

Titre proposé : ${proposal.title}
Type : ${proposal.kind === "seo" ? "SEO (recherche Google)" : "AI-SEO / GEO (citation par les LLM)"}
Requête / question cible : ${proposal.target_query}
Angle / justification : ${proposal.rationale}
Slug suggéré : ${proposal.suggested_slug}
Formations associées : ${(proposal.formation_tags ?? []).join(", ") || "(aucune)"}
${comment ? `\nConsignes de l'équipe WeiD pour cet article (à respecter en priorité) :\n${comment}\n` : ""}
Réponds via le schéma JSON imposé.`;

    // maxTokens 8000 (down from 16000): a 1500-word article needs ~3-4k output
    // tokens, and Anthropic's rate limiter reserves max_tokens per request —
    // 16k reservations made concurrent validations trip the org TPM limit.
    const article = await generateJSON<Article>({
      system: SYSTEM,
      prompt,
      schema: ARTICLE_SCHEMA,
      maxTokens: 8000,
    });

    // Ensure unique slug.
    let slug = (article.slug || proposal.suggested_slug || "article").trim();
    for (let i = 0; i < 5; i++) {
      const { data: clash } = await supabase
        .from("blog_posts")
        .select("id")
        .eq("slug", slug)
        .maybeSingle();
      if (!clash) break;
      slug = `${article.slug}-${i + 2}`;
    }

    const { data: post, error: insErr } = await supabase
      .from("blog_posts")
      .insert({
        title: article.title,
        slug,
        excerpt: article.excerpt,
        content: article.content_markdown,
        meta_title: article.meta_title,
        meta_description: article.meta_description,
        tags: Array.isArray(article.tags) ? article.tags : [],
        formation_tags: proposal.formation_tags ?? [],
        status: "draft",
        hidden_from_listing: true,
        author_id: userId,
      })
      .select("id, slug")
      .single();
    if (insErr) throw insErr;

    await supabase
      .from("blog_topic_proposals")
      .update({ status: "generated", generated_post_id: post.id })
      .eq("id", proposalId);

    console.log(`[generate-blog-article] proposal=${proposalId} post=${post.id} slug=${post.slug}`);
    return new Response(
      JSON.stringify({ ok: true, post_id: post.id, slug: post.slug }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("[generate-blog-article] error:", error);
    if (proposalId) {
      await supabase.from("blog_topic_proposals").update({ status: "failed" }).eq("id", proposalId);
    }
    return new Response(
      JSON.stringify({ ok: false, error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
};

serve(handler);
