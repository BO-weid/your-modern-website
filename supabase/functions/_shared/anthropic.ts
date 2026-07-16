// Minimal Anthropic Messages API helper for edge functions.
// Uses structured outputs (output_config.format = json_schema) so the model
// returns schema-valid JSON directly — no fragile text parsing, no reasoning
// leaking into the response. Default model: claude-opus-4-8.
// Retries on 429 (rate limit) / 529 (overloaded) / 5xx with backoff,
// honoring the retry-after header when present.

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const DEFAULT_MODEL = "claude-opus-4-8";
const MAX_ATTEMPTS = 3;

export interface GenerateJSONOptions {
  system: string;
  prompt: string;
  schema: Record<string, unknown>; // JSON Schema (object root, additionalProperties:false)
  maxTokens?: number;
  model?: string;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function generateJSON<T = unknown>(opts: GenerateJSONOptions): Promise<T> {
  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) throw new Error("Missing ANTHROPIC_API_KEY secret");

  let lastError = "";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const res = await fetch(ANTHROPIC_URL, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: opts.model ?? DEFAULT_MODEL,
        max_tokens: opts.maxTokens ?? 8000,
        system: opts.system,
        messages: [{ role: "user", content: opts.prompt }],
        output_config: { format: { type: "json_schema", schema: opts.schema } },
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const text = (data.content ?? [])
        .filter((b: { type: string }) => b.type === "text")
        .map((b: { text: string }) => b.text)
        .join("");
      if (!text) throw new Error("Anthropic returned no text content");
      return JSON.parse(text) as T;
    }

    lastError = `Anthropic API ${res.status}: ${await res.text()}`;
    const retryable = res.status === 429 || res.status === 529 || res.status >= 500;
    if (!retryable || attempt === MAX_ATTEMPTS) throw new Error(lastError);

    const retryAfter = Number(res.headers.get("retry-after"));
    const delayMs = Number.isFinite(retryAfter) && retryAfter > 0
      ? Math.min(retryAfter * 1000, 60_000)
      : attempt * 20_000; // 20s, then 40s
    console.warn(`[anthropic] ${res.status} on attempt ${attempt}, retrying in ${delayMs}ms`);
    await sleep(delayMs);
  }
  throw new Error(lastError);
}
