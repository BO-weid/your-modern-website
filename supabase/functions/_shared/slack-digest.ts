/**
 * Posts a simple Block Kit "digest" message to a Slack incoming webhook.
 * Distinct from _shared/slack-notifications.ts (which is lead-shaped) — this is
 * for free-form weekly summaries (e.g. blog topic proposals to #reporting).
 */

export interface SlackDigestOptions {
  webhookUrl?: string | null;
  headerText: string;          // plain_text header
  introMrkdwn?: string;        // intro paragraph (mrkdwn)
  items?: string[];            // bullet lines (mrkdwn), chunked across section blocks
  contextMrkdwn?: string;      // small footer line (mrkdwn)
}

// Slack section text hard limit is 3000 chars; we chunk well below that.
const LINES_PER_BLOCK = 8;

export async function sendSlackDigest(opts: SlackDigestOptions): Promise<boolean> {
  const url = opts.webhookUrl;
  if (!url) {
    console.warn("[slack-digest] No webhook URL configured — skipping Slack notification");
    return false;
  }

  const blocks: unknown[] = [
    { type: "header", text: { type: "plain_text", text: opts.headerText, emoji: true } },
  ];

  if (opts.introMrkdwn) {
    blocks.push({ type: "section", text: { type: "mrkdwn", text: opts.introMrkdwn } });
  }

  const items = opts.items ?? [];
  for (let i = 0; i < items.length; i += LINES_PER_BLOCK) {
    const chunk = items.slice(i, i + LINES_PER_BLOCK).join("\n");
    blocks.push({ type: "section", text: { type: "mrkdwn", text: chunk } });
  }

  if (opts.contextMrkdwn) {
    blocks.push({ type: "context", elements: [{ type: "mrkdwn", text: opts.contextMrkdwn }] });
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blocks }),
    });
    if (!res.ok) {
      console.error(`[slack-digest] Slack returned ${res.status}: ${await res.text()}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error("[slack-digest] Failed to post to Slack:", e);
    return false;
  }
}
