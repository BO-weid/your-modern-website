// Edge Function "weid-chat" — assistant virtuel public du site WeiD Education.
//
// Remplace l'ancien serveur Express (server/index.js) qui devait tourner en
// permanence sur Railway. Ici tout est serverless : Lovable/Supabase déploie
// cette fonction, et le front l'appelle via supabase.functions.invoke('weid-chat').
//
// Différence avec l'ancienne version : plus de RAG par embeddings (impossible en
// Deno). À la place, TOUTE la base de connaissances est injectée dans le prompt,
// mise en cache (prompt caching) → après le 1er appel, les ~55k tokens de contexte
// sont relus à ~10% du prix. Le comportement (ton, format [ACTIONS]/[LEAD_CAPTURE])
// est identique : le prompt système est copié verbatim de l'ancien serveur.
//
// Secret requis (déjà configuré pour ce projet Supabase) : ANTHROPIC_API_KEY.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SYSTEM_PROMPT } from "./system-prompt.ts";
import { KNOWLEDGE } from "./knowledge.ts";

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
// Haiku 4.5 : plus rapide (~5s vs ~8s) et ~3× moins cher que Sonnet. Largement
// suffisant pour un FAQ avec toute la base de connaissances dans le prompt.
// (Hardcodé, et non lié à ANTHROPIC_MODEL_DEFAULT qui sert à l'agent marketing.)
const MODEL = "claude-haiku-4-5";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

interface HistoryMessage {
  role: "user" | "assistant";
  content: string;
}

// ── Classification par thème (liste fermée) ─────────────────────────────────
const THEMES = [
  "Bourses & tarifs",
  "Admission & concours",
  "Hébergement",
  "Reconnaissance / CPGE",
  "Formations",
  "Vie étudiante",
  "Autre",
];

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

// Ramène la sortie du modèle à l'un des libellés exacts (sinon "Autre").
function matchTheme(out: string): string {
  const o = norm(out);
  return (
    THEMES.find((t) => norm(t) === o) ??
    THEMES.find((t) => o.includes(norm(t)) || norm(t).includes(o)) ??
    "Autre"
  );
}

// Classe la question dans un thème via Haiku (le moins cher). Renvoie "Autre" en cas d'échec.
async function classifyTheme(apiKey: string, question: string): Promise<string> {
  const system =
    "Tu es un classifieur pour le site d'une prépa (WeiD Education). " +
    "Classe la question du visiteur dans EXACTEMENT une de ces catégories :\n" +
    THEMES.map((t) => `- ${t}`).join("\n") +
    "\nRéponds UNIQUEMENT par le libellé exact de la catégorie, sans ponctuation ni phrase.";
  try {
    const res = await fetch(ANTHROPIC_URL, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5",
        max_tokens: 24,
        system,
        messages: [{ role: "user", content: question }],
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return "Autre";
    const d = await res.json();
    const raw = (d?.content?.find((b: { type: string }) => b.type === "text")?.text ?? "").trim();
    return matchTheme(raw);
  } catch {
    return "Autre";
  }
}

// Exécute une tâche après avoir répondu (n'ajoute pas de latence à la réponse).
function runBackground(p: Promise<unknown>) {
  const er = (globalThis as { EdgeRuntime?: { waitUntil?: (p: Promise<unknown>) => void } }).EdgeRuntime;
  const safe = p.catch((e) => console.error("[weid-chat] tâche de fond :", String((e as Error)?.message ?? e)));
  if (er?.waitUntil) er.waitUntil(safe);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  // ── Lecture + validation de l'entrée ──────────────────────────────────────
  let body: { question?: unknown; history?: unknown; session_id?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Corps de requête invalide." }, 400);
  }

  const question = typeof body.question === "string" ? body.question.trim() : "";
  const sessionId = typeof body.session_id === "string" ? body.session_id.slice(0, 80) : null;
  if (!question) return json({ error: '"question" (string) est requis.' }, 400);
  if (question.length > 500) {
    return json({ error: '"question" doit faire moins de 500 caractères.' }, 400);
  }

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const history: HistoryMessage[] = rawHistory
    .filter(
      (m): m is HistoryMessage =>
        !!m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0,
    )
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content }));

  // ── Clé API (secret Supabase) ─────────────────────────────────────────────
  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) {
    return json({ error: "Clé API Anthropic non configurée côté serveur." }, 500);
  }

  // ── Construction du prompt ────────────────────────────────────────────────
  // system = [ prompt système , base de connaissances ]
  // cache_control sur le DERNIER bloc → met en cache system + connaissances
  // (mêmes octets à chaque requête → cache partagé entre tous les visiteurs).
  const system = [
    { type: "text", text: SYSTEM_PROMPT },
    {
      type: "text",
      text: `Informations disponibles sur WeiD Education :\n\n${KNOWLEDGE}`,
      cache_control: { type: "ephemeral" },
    },
  ];

  const messages = [...history, { role: "user", content: question }];

  // ── Appel Anthropic ───────────────────────────────────────────────────────
  let res: Response;
  try {
    res = await fetch(ANTHROPIC_URL, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 600, system, messages }),
      signal: AbortSignal.timeout(28_000),
    });
  } catch (e) {
    console.error("[weid-chat] échec réseau Anthropic :", String(e));
    return json({ error: "Le service de chat est momentanément indisponible." }, 502);
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error(`[weid-chat] Anthropic ${res.status} : ${detail.slice(0, 300)}`);
    if (res.status === 401) return json({ error: "Clé API invalide." }, 500);
    if (res.status === 429) {
      return json({ error: "Trop de requêtes. Réessayez dans quelques secondes." }, 429);
    }
    return json({ error: "Erreur du service de chat." }, 502);
  }

  const data = await res.json().catch(() => null);
  const answer =
    data?.content?.find((b: { type: string }) => b.type === "text")?.text ?? "";

  if (!answer) {
    console.error("[weid-chat] réponse Anthropic sans texte :", JSON.stringify(data)?.slice(0, 300));
    return json({ error: "Réponse vide du service de chat." }, 502);
  }

  const u = data.usage ?? {};
  console.log(
    `[weid-chat] "${question.slice(0, 50)}" | in=${u.input_tokens} out=${u.output_tokens} ` +
      `cacheW=${u.cache_creation_input_tokens ?? 0} cacheR=${u.cache_read_input_tokens ?? 0}`,
  );

  // ── Journalisation de l'échange (best-effort, ne bloque jamais la réponse) ─
  // Détecte un éventuel [LEAD_CAPTURE] dans la réponse pour le suivi commercial.
  const leadMatch = answer.match(/\[LEAD_CAPTURE\]([\s\S]*?)\[\/LEAD_CAPTURE\]/);
  let leadProposed = false;
  let leadType: string | null = null;
  if (leadMatch) {
    leadProposed = true;
    try {
      const parsed = JSON.parse(leadMatch[1].trim()) as { type?: unknown };
      if (typeof parsed.type === "string") leadType = parsed.type;
    } catch { /* type non parsable : on garde juste lead_proposed */ }
  }

  // Classification du thème (Haiku) + insertion : en TÂCHE DE FOND, après la
  // réponse, pour ne pas ajouter de latence côté visiteur.
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (supabaseUrl && serviceKey) {
    const logExchange = async () => {
      const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

      // 1. Cœur de l'échange (colonnes garanties) — l'enregistrement ne doit
      //    JAMAIS dépendre du thème ni d'une colonne récente.
      const { data: inserted, error: insErr } = await supabase
        .from("chatbot_conversations")
        .insert({
          session_id: sessionId,
          question,
          answer,
          lead_proposed: leadProposed,
          lead_type: leadType,
        })
        .select("id")
        .single();
      if (insErr || !inserted) {
        console.error("[weid-chat] enregistrement échoué :", insErr?.message);
        return;
      }

      // 2. Thème (bonus) : classification puis mise à jour, best-effort.
      //    Si la colonne `theme` n'existe pas encore, on ignore sans casser le log.
      try {
        const theme = await classifyTheme(apiKey, question);
        await supabase.from("chatbot_conversations").update({ theme }).eq("id", inserted.id);
      } catch { /* thème optionnel */ }
    };
    runBackground(logExchange());
  }

  return json({ answer });
});
