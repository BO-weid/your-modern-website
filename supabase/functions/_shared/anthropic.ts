// Minimal Anthropic Messages API helper for edge functions.
// Uses structured outputs (output_config.format = json_schema) so the model
// returns schema-valid JSON directly — no fragile text parsing, no reasoning
// leaking into the response. Default model: claude-opus-4-8.

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const DEFAULT_MODEL = "claude-opus-4-8";

export interface GenerateJSONOptions {
  system: string;
  prompt: string;
  schema: Record<string, unknown>; // JSON Schema (object root, additionalProperties:false)
  maxTokens?: number;
  model?: string;
}

export async function generateJSON<T = unknown>(opts: GenerateJSONOptions): Promise<T> {
  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) throw new Error("Missing ANTHROPIC_API_KEY secret");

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

  if (!res.ok) {
    throw new Error(`Anthropic API ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  const text = (data.content ?? [])
    .filter((b: { type: string }) => b.type === "text")
    .map((b: { text: string }) => b.text)
    .join("");

  if (!text) throw new Error("Anthropic returned no text content");
  return JSON.parse(text) as T;
}
