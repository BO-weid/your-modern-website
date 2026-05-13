// @ts-nocheck
// unsubscribe-verify
// ------------------
// Endpoint public (verify_jwt = false) qui :
//  1. Décode le token base64url(contact_id|campaign_id|hmac_hex)
//  2. Vérifie la signature HMAC-SHA256 avec UNSUBSCRIBE_HMAC_SECRET
//  3. Insère dans email_unsubscribes + marque contacts.unsubscribed = true
//
// Sans cette vérification serveur on ne peut pas faire d'envoi RGPD-compliant.

import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function b64urlDecode(t: string): string {
  const padded = t.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((t.length + 3) % 4);
  return atob(padded);
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a[i] ^ b[i];
  return r === 0;
}

async function verifyHmac(payload: string, sigHex: string, secret: string): Promise<boolean> {
  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
    );
    const expected = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
    return timingSafeEqual(expected, hexToBytes(sigHex));
  } catch {
    return false;
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { token } = await req.json();
    if (!token || typeof token !== "string") {
      return new Response(JSON.stringify({ ok: false, reason: "missing_token" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const secret = Deno.env.get("UNSUBSCRIBE_HMAC_SECRET");
    if (!secret) {
      return new Response(JSON.stringify({ ok: false, reason: "server_misconfigured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let raw: string;
    try { raw = b64urlDecode(token); }
    catch {
      return new Response(JSON.stringify({ ok: false, reason: "invalid_token" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parts = raw.split("|");
    if (parts.length !== 3) {
      return new Response(JSON.stringify({ ok: false, reason: "invalid_token" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const [contactId, campaignId, sigHex] = parts;
    const payload = `${contactId}|${campaignId}`;

    const sigOk = await verifyHmac(payload, sigHex, secret);
    if (!sigOk) {
      return new Response(JSON.stringify({ ok: false, reason: "bad_signature" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Test tokens (envoyés par send-campaign-test) ont contactId = "test-<uuid>".
    // On retourne ok sans rien écrire en base — c'est un mail de test admin.
    if (contactId.startsWith("test-")) {
      return new Response(JSON.stringify({ ok: true, test: true }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!UUID_RE.test(contactId)) {
      return new Response(JSON.stringify({ ok: false, reason: "invalid_contact" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: contact } = await supabase
      .from("contacts").select("id,email").eq("id", contactId).maybeSingle();
    if (!contact?.email) {
      return new Response(JSON.stringify({ ok: false, reason: "contact_not_found" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    await supabase.from("email_unsubscribes").insert({
      contact_id: contactId,
      email: contact.email,
      source: "campaign_link",
      source_campaign_id: UUID_RE.test(campaignId) ? campaignId : null,
    });

    await supabase.from("contacts").update({ unsubscribed: true, updated_at: new Date().toISOString() }).eq("id", contactId);

    return new Response(JSON.stringify({ ok: true, email: contact.email }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("unsubscribe-verify error", e);
    return new Response(JSON.stringify({ ok: false, reason: "server_error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
