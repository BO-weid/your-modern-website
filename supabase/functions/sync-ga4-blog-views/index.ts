// Syncs Google Analytics 4 page views for /blog/* paths into blog_views_daily.
//
// Modes:
//   - default (cron, daily): syncs the last few days.
//   - backfill: POST { "startDate": "2023-01-01" } to import full history once.
//
// Requires secrets:
//   GA4_PROPERTY_ID            numeric GA4 property id (NOT the G-XXXX measurement id)
//   GA4_SERVICE_ACCOUNT_JSON   service-account JSON key (Analytics Data API enabled, Viewer on the property)
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const GA_SCOPE = "https://www.googleapis.com/auth/analytics.readonly";

// --- base64url helpers ---------------------------------------------------
function base64url(input: ArrayBuffer | string): string {
  let bytes: Uint8Array;
  if (typeof input === "string") bytes = new TextEncoder().encode(input);
  else bytes = new Uint8Array(input);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const b64 = pem
    .replace(/-----BEGIN PRIVATE KEY-----/, "")
    .replace(/-----END PRIVATE KEY-----/, "")
    .replace(/\s+/g, "");
  const bin = atob(b64);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return buf.buffer;
}

// --- Google service-account OAuth2 (JWT bearer) --------------------------
async function getAccessToken(sa: { client_email: string; private_key: string }): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const claim = {
    iss: sa.client_email,
    scope: GA_SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  };
  const unsigned = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(claim))}`;

  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToArrayBuffer(sa.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned),
  );
  const jwt = `${unsigned}.${base64url(sig)}`;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  if (!res.ok) throw new Error(`Google token error ${res.status}: ${await res.text()}`);
  const json = await res.json();
  return json.access_token as string;
}

// pagePath -> blog slug; returns null for non-article paths (index, etc.)
function slugFromPath(pagePath: string): string | null {
  let p = pagePath.split("?")[0].split("#")[0];
  const m = p.match(/^\/blog\/([^/]+)\/?$/);
  if (!m) return null;
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return m[1];
  }
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const propertyId = Deno.env.get("GA4_PROPERTY_ID");
    const saRaw = Deno.env.get("GA4_SERVICE_ACCOUNT_JSON");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    if (!propertyId || !saRaw) {
      throw new Error("Missing GA4_PROPERTY_ID or GA4_SERVICE_ACCOUNT_JSON secret");
    }

    let startDate = "3daysAgo";
    try {
      const body = await req.json();
      if (body && typeof body.startDate === "string") startDate = body.startDate;
    } catch {
      // no body (cron) -> default window
    }

    const sa = JSON.parse(saRaw);
    const accessToken = await getAccessToken(sa);

    // Pull all /blog/ pageviews per day in the window.
    const reportRes = await fetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "date" }, { name: "pagePath" }],
          metrics: [{ name: "screenPageViews" }],
          dimensionFilter: {
            filter: {
              fieldName: "pagePath",
              stringFilter: { matchType: "BEGINS_WITH", value: "/blog/" },
            },
          },
          limit: 100000,
        }),
      },
    );
    if (!reportRes.ok) throw new Error(`GA4 runReport ${reportRes.status}: ${await reportRes.text()}`);
    const report = await reportRes.json();

    // Aggregate by (slug, view_date)
    const agg = new Map<string, { slug: string; view_date: string; views: number }>();
    for (const row of report.rows ?? []) {
      const dateRaw = row.dimensionValues?.[0]?.value ?? ""; // YYYYMMDD
      const pagePath = row.dimensionValues?.[1]?.value ?? "";
      const views = parseInt(row.metricValues?.[0]?.value ?? "0", 10) || 0;
      const slug = slugFromPath(pagePath);
      if (!slug || dateRaw.length !== 8) continue;
      const view_date = `${dateRaw.slice(0, 4)}-${dateRaw.slice(4, 6)}-${dateRaw.slice(6, 8)}`;
      const key = `${slug}|${view_date}`;
      const existing = agg.get(key);
      if (existing) existing.views += views;
      else agg.set(key, { slug, view_date, views });
    }

    const rows = [...agg.values()].map((r) => ({ ...r, source: "ga4", updated_at: new Date().toISOString() }));

    const supabase = createClient(supabaseUrl, serviceKey);
    let upserted = 0;
    // Chunk upserts to stay well within payload limits.
    for (let i = 0; i < rows.length; i += 500) {
      const chunk = rows.slice(i, i + 500);
      const { error } = await supabase
        .from("blog_views_daily")
        .upsert(chunk, { onConflict: "slug,view_date" });
      if (error) throw error;
      upserted += chunk.length;
    }

    console.log(`[sync-ga4-blog-views] startDate=${startDate} rows=${rows.length} upserted=${upserted}`);
    return new Response(
      JSON.stringify({ ok: true, startDate, days_rows: rows.length, upserted }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("[sync-ga4-blog-views] error:", error);
    return new Response(
      JSON.stringify({ ok: false, error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
};

serve(handler);
