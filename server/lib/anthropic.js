/**
 * Appel à l'API Anthropic (Claude Sonnet 4.6) avec Prompt Caching.
 *
 * Structure du prompt :
 *   [system]    Prompt système  ← cache_control (mis en cache dès 1024 tokens)
 *   [messages]  Historique (messages précédents, texte simple)
 *   [user]      Contexte RAG    ← cache_control (couvre system+contexte ≥ 1024 tokens)
 *   [user]      Question actuelle (non cachée, change à chaque appel)
 *
 * Caching efficace si :
 *   - Le prompt système grandit (prompt final > 1024 tokens) → cache du système seul
 *   - Le contexte est identique à la requête précédente → cache hit sur le bloc contexte
 *
 * Tarifs Claude Sonnet 4.6 (USD / 1M tokens) :
 *   Input      : $3.00   Output    : $15.00
 *   Cache write: $3.75   Cache read: $0.30  (90% moins cher qu'un input normal)
 */

import Anthropic from '@anthropic-ai/sdk';

const MODEL = 'claude-sonnet-4-6';

const SYSTEM_PROMPT = `Tu es l'assistant virtuel de WeiD Education. Tu réponds aux visiteurs en t'appuyant uniquement sur les chunks d'informations fournis. Si tu n'as pas l'information, redirige poliment vers le formulaire de contact ou les Journées Portes Ouvertes. Pas d'emoji, pas de flatterie d'ouverture, ton sobre et professionnel.`;

// ── Tarifs Claude Sonnet 4.6 (USD / million de tokens) ───────────────────────
const PRICE = {
  input:      3.00 / 1_000_000,
  output:    15.00 / 1_000_000,
  cacheWrite: 3.75 / 1_000_000,
  cacheRead:  0.30 / 1_000_000,
};

function computeCost(usage) {
  const inputCost      = (usage.input_tokens                  ?? 0) * PRICE.input;
  const outputCost     = (usage.output_tokens                 ?? 0) * PRICE.output;
  const cacheWriteCost = (usage.cache_creation_input_tokens   ?? 0) * PRICE.cacheWrite;
  const cacheReadCost  = (usage.cache_read_input_tokens       ?? 0) * PRICE.cacheRead;
  return {
    totalUSD: inputCost + outputCost + cacheWriteCost + cacheReadCost,
    breakdown: { inputCost, outputCost, cacheWriteCost, cacheReadCost },
  };
}

// ── Client singleton ──────────────────────────────────────────────────────────

let _client = null;
function getClient() {
  if (_client) return _client;
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || key.length < 20) {
    throw new Error('ANTHROPIC_API_KEY manquante ou invalide dans .env');
  }
  _client = new Anthropic({ apiKey: key });
  return _client;
}

// ── Chat principal ────────────────────────────────────────────────────────────

/**
 * Envoie une question à Claude avec le contexte RAG et l'historique de conversation.
 *
 * @param {string}   question  - Question de l'utilisateur
 * @param {string}   context   - Chunks RAG concaténés (provient de search.js)
 * @param {Array}    history   - Historique [{role:'user'|'assistant', content:string}]
 * @returns {{ answer, usage, cost, cacheStatus }}
 */
export async function chat(question, context, history = []) {
  const client = getClient();

  // Historique passé en messages simples (sans cache_control)
  const historyMessages = history.map(msg => ({
    role: msg.role,
    content: msg.content,
  }));

  // Message courant : contexte (cacheable) + question (non cacheable)
  const currentUserMessage = {
    role: 'user',
    content: [
      {
        type: 'text',
        text: `Informations disponibles sur WeiD Education :\n\n${context}`,
        cache_control: { type: 'ephemeral' },   // cache system+contexte si ≥ 1024 tokens
      },
      {
        type: 'text',
        text: question,
      },
    ],
  };

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 600,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },   // sera actif une fois le prompt final > 1024 tokens
      },
    ],
    messages: [...historyMessages, currentUserMessage],
  });

  const usage = response.usage;
  const cost  = computeCost(usage);

  // Statut du cache (pour les logs)
  const cacheCreated = usage.cache_creation_input_tokens ?? 0;
  const cacheRead    = usage.cache_read_input_tokens     ?? 0;
  let cacheStatus = 'none';
  if (cacheRead > 0 && cacheCreated === 0) cacheStatus = 'hit';
  else if (cacheCreated > 0)               cacheStatus = 'write';

  return {
    answer: response.content[0].text,
    usage: {
      inputTokens:       usage.input_tokens,
      outputTokens:      usage.output_tokens,
      cacheWriteTokens:  cacheCreated,
      cacheReadTokens:   cacheRead,
      totalInputTokens:  (usage.input_tokens ?? 0) + cacheCreated + cacheRead,
    },
    cost,
    cacheStatus,
    model: response.model,
  };
}
