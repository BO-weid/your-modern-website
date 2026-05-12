import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const GMAIL_CLIENT_ID = Deno.env.get("GMAIL_CLIENT_ID")!;
const GMAIL_CLIENT_SECRET = Deno.env.get("GMAIL_CLIENT_SECRET")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface SyncRequest {
  // Sync specific user's connected Gmail. If absent, the caller's user is used.
  gmail_token_id?: string;
  // Number of days back to sync (default 30, max 365)
  days?: number;
}

function decodeBase64Url(input: string): string {
  try {
    const b64 = input.replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
    const bin = atob(b64 + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  } catch {
    return "";
  }
}

function parseAddress(raw: string | undefined): { name: string | null; email: string | null } {
  if (!raw) return { name: null, email: null };
  const m = raw.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  if (m) {
    return {
      name: (m[1] || "").trim() || null,
      email: m[2].trim().toLowerCase(),
    };
  }
  return { name: null, email: raw.trim().toLowerCase() };
}

function getHeader(headers: Array<{ name: string; value: string }>, name: string): string | undefined {
  const lower = name.toLowerCase();
  return headers.find((h) => h.name.toLowerCase() === lower)?.value;
}

function extractPlainText(payload: any): string {
  if (!payload) return "";
  // direct text/plain
  if (payload.mimeType === "text/plain" && payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }
  // text/html fallback
  if (payload.mimeType === "text/html" && payload.body?.data) {
    const html = decodeBase64Url(payload.body.data);
    return html.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ");
  }
  // walk parts
  if (Array.isArray(payload.parts)) {
    for (const p of payload.parts) {
      const txt = extractPlainText(p);
      if (txt) return txt;
    }
  }
  return "";
}

function detectAttachments(payload: any): boolean {
  if (!payload) return false;
  if (payload.filename && payload.body?.attachmentId) return true;
  if (Array.isArray(payload.parts)) {
    return payload.parts.some((p: any) => detectAttachments(p));
  }
  return false;
}

async function refreshAccessToken(supabase: any, tokenRow: any): Promise<string | null> {
  if (new Date(tokenRow.token_expiry) > new Date(Date.now() + 60_000)) {
    return tokenRow.access_token;
  }
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: GMAIL_CLIENT_ID,
      client_secret: GMAIL_CLIENT_SECRET,
      refresh_token: tokenRow.refresh_token,
      grant_type: "refresh_token",
    }),
  });
  if (!r.ok) {
    console.error("Refresh failed:", await r.text());
    return null;
  }
  const j = await r.json();
  await supabase
    .from("gmail_oauth_tokens")
    .update({
      access_token: j.access_token,
      token_expiry: new Date(Date.now() + j.expires_in * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", tokenRow.id);
  return j.access_token;
}

async function listMessageIds(accessToken: string, days: number): Promise<string[]> {
  const ids: string[] = [];
  let pageToken: string | undefined;
  // gmail "newer_than:30d" is supported
  const q = encodeURIComponent(`newer_than:${days}d -in:chats`);
  do {
    const url =
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=500&q=${q}` +
      (pageToken ? `&pageToken=${pageToken}` : "");
    const r = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
    if (!r.ok) {
      console.error("List messages failed:", await r.text());
      break;
    }
    const j = await r.json();
    if (Array.isArray(j.messages)) {
      for (const m of j.messages) ids.push(m.id);
    }
    pageToken = j.nextPageToken;
    // safety cap
    if (ids.length > 5000) break;
  } while (pageToken);
  return ids;
}

async function fetchMessage(accessToken: string, id: string): Promise<any | null> {
  const r = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=full`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!r.ok) {
    console.error(`Fetch message ${id} failed:`, r.status);
    return null;
  }
  return await r.json();
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsErr } = await userClient.auth.getClaims(token);
    if (claimsErr || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const callerId = claimsData.claims.sub as string;

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // verify admin
    const { data: isAdminData } = await supabase.rpc("has_role", {
      _user_id: callerId,
      _role: "admin",
    });
    if (!isAdminData) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let body: SyncRequest = {};
    try {
      body = await req.json();
    } catch { /* empty body ok */ }

    const days = Math.min(Math.max(body.days ?? 30, 1), 365);

    // Resolve target gmail token (caller's account by default)
    let tokenQuery = supabase.from("gmail_oauth_tokens").select("*").eq("is_active", true);
    if (body.gmail_token_id) {
      tokenQuery = tokenQuery.eq("id", body.gmail_token_id);
    } else {
      tokenQuery = tokenQuery.eq("user_id", callerId);
    }
    const { data: tokenRow, error: tokenErr } = await tokenQuery.maybeSingle();
    if (tokenErr || !tokenRow) {
      return new Response(JSON.stringify({ error: "No connected Gmail account" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const accessToken = await refreshAccessToken(supabase, tokenRow);
    if (!accessToken) {
      return new Response(JSON.stringify({ error: "Failed to refresh token" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const accountEmail: string = (tokenRow.email || "").toLowerCase();

    // Build the lookup map of (email -> contact_id)
    const emailToContact = new Map<string, string>();

    // contacts
    {
      const pageSize = 1000;
      let from = 0;
      while (true) {
        const { data, error } = await supabase
          .from("contacts")
          .select("id,email")
          .not("email", "is", null)
          .range(from, from + pageSize - 1);
        if (error) {
          console.error("contacts fetch error", error);
          break;
        }
        if (!data || data.length === 0) break;
        for (const c of data) {
          const e = (c.email || "").toLowerCase().trim();
          if (e && !emailToContact.has(e)) emailToContact.set(e, c.id);
        }
        if (data.length < pageSize) break;
        from += pageSize;
      }
    }

    // crm_talents (also map their email -> contact_id when they have one)
    {
      const pageSize = 1000;
      let from = 0;
      while (true) {
        const { data, error } = await supabase
          .from("crm_talents")
          .select("contact_id,email")
          .not("email", "is", null)
          .not("contact_id", "is", null)
          .range(from, from + pageSize - 1);
        if (error) {
          console.error("crm_talents fetch error", error);
          break;
        }
        if (!data || data.length === 0) break;
        for (const c of data) {
          const e = (c.email || "").toLowerCase().trim();
          if (e && c.contact_id && !emailToContact.has(e)) emailToContact.set(e, c.contact_id);
        }
        if (data.length < pageSize) break;
        from += pageSize;
      }
    }

    console.log(`Loaded ${emailToContact.size} email→contact mappings; account=${accountEmail}; days=${days}`);

    const messageIds = await listMessageIds(accessToken, days);
    console.log(`Found ${messageIds.length} message ids`);

    let inserted = 0;
    let skippedNoMatch = 0;
    let skippedDup = 0;
    let errors = 0;

    // Process sequentially with small concurrency
    const concurrency = 5;
    for (let i = 0; i < messageIds.length; i += concurrency) {
      const batch = messageIds.slice(i, i + concurrency);
      const msgs = await Promise.all(batch.map((id) => fetchMessage(accessToken, id)));

      for (const msg of msgs) {
        if (!msg) {
          errors++;
          continue;
        }
        try {
          const headers = msg.payload?.headers || [];
          const fromRaw = getHeader(headers, "From");
          const toRaw = getHeader(headers, "To");
          const ccRaw = getHeader(headers, "Cc");
          const subject = getHeader(headers, "Subject") || "";
          const dateHeader = getHeader(headers, "Date");
          const internalMs = msg.internalDate ? parseInt(msg.internalDate) : null;
          const occurredAt = internalMs
            ? new Date(internalMs).toISOString()
            : dateHeader
            ? new Date(dateHeader).toISOString()
            : new Date().toISOString();

          const from = parseAddress(fromRaw);
          const tos = (toRaw || "").split(",").map((s) => parseAddress(s)).filter((a) => a.email);
          const ccs = (ccRaw || "").split(",").map((s) => parseAddress(s)).filter((a) => a.email);

          // direction
          const fromEmail = from.email || "";
          const isOutgoing = fromEmail === accountEmail;

          // Find matching contact
          let matchedContactId: string | null = null;
          let matchedAddress: { name: string | null; email: string | null } | null = null;

          if (isOutgoing) {
            for (const a of [...tos, ...ccs]) {
              if (a.email && emailToContact.has(a.email)) {
                matchedContactId = emailToContact.get(a.email)!;
                matchedAddress = a;
                break;
              }
            }
          } else {
            if (from.email && emailToContact.has(from.email)) {
              matchedContactId = emailToContact.get(from.email)!;
              matchedAddress = from;
            }
          }

          if (!matchedContactId) {
            skippedNoMatch++;
            continue;
          }

          const bodyText = extractPlainText(msg.payload).replace(/\s+/g, " ").trim();
          const preview = bodyText.substring(0, 200);
          const hasAttachments = detectAttachments(msg.payload);

          const metadata = {
            gmail_message_id: msg.id,
            gmail_thread_id: msg.threadId,
            gmail_account_id: tokenRow.id,
            gmail_account_email: accountEmail,
            subject,
            from_email: from.email,
            from_name: from.name,
            to_email: isOutgoing ? matchedAddress?.email : accountEmail,
            to_name: isOutgoing ? matchedAddress?.name : null,
            preview,
            direction: isOutgoing ? "outgoing" : "incoming",
            has_attachments: hasAttachments,
            snippet: msg.snippet || null,
            occurred_at: occurredAt,
          };

          const { error: insertErr } = await supabase.from("contact_activity_logs").insert({
            contact_id: matchedContactId,
            action_type: isOutgoing ? "email_sortant" : "email_entrant",
            new_value: subject || null,
            notes: preview || null,
            changed_by: tokenRow.user_id,
            metadata,
            created_at: occurredAt,
          });

          if (insertErr) {
            // unique violation = duplicate
            if ((insertErr as any).code === "23505") {
              skippedDup++;
            } else {
              console.error("Insert failed:", insertErr);
              errors++;
            }
          } else {
            inserted++;
          }
        } catch (e) {
          console.error("Process message error:", e);
          errors++;
        }
      }
    }

    const summary = {
      account: accountEmail,
      days,
      total_messages: messageIds.length,
      inserted,
      skipped_no_match: skippedNoMatch,
      skipped_duplicate: skippedDup,
      errors,
    };
    console.log("Sync done:", summary);

    return new Response(JSON.stringify({ status: "ok", ...summary }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Unhandled error:", e);
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
