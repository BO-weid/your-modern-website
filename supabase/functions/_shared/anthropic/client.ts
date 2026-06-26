// Client Claude (API Anthropic) pour l'agent marketing.
// Edge Function Deno → appel HTTPS direct à /v1/messages (pas de SDK dans ce runtime).
// Clé API côté serveur uniquement (secret Supabase), jamais exposée au front.

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const DEFAULT_MODEL = Deno.env.get("ANTHROPIC_MODEL_DEFAULT") ?? "claude-sonnet-4-6";
const PLANNING_MODEL = Deno.env.get("ANTHROPIC_MODEL_PLANNING") ?? "claude-opus-4-8";

export type ClaudeMessage = { role: "user" | "assistant"; content: unknown };

export interface ClaudeResponse {
  stop_reason: string;
  content: Array<
    | { type: "text"; text: string }
    | { type: "tool_use"; id: string; name: string; input: Record<string, unknown> }
  >;
}

export async function callClaude(opts: {
  system: string;
  messages: ClaudeMessage[];
  tools?: unknown[];
  planning?: boolean;
  maxTokens?: number;
}): Promise<ClaudeResponse> {
  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY non configurée (secret Supabase)");

  const res = await fetch(ANTHROPIC_URL, {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: opts.planning ? PLANNING_MODEL : DEFAULT_MODEL,
      max_tokens: opts.maxTokens ?? 4096,
      system: opts.system,
      messages: opts.messages,
      ...(opts.tools ? { tools: opts.tools, tool_choice: { type: "auto" } } : {}),
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Anthropic ${res.status}: ${body}`);
  }
  return (await res.json()) as ClaudeResponse;
}

export { DEFAULT_MODEL, PLANNING_MODEL };
