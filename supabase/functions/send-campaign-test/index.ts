// @ts-nocheck
//
// send-campaign-test
// ------------------
// Envoie un test de la campagne au seul email de l'admin connecté.
//
// IMPORTANT — NE PAS REVENIR AU CONNECTOR GATEWAY LOVABLE
// Toutes nos fonctions Resend (send-brochure, mails Tally, send-campaign,
// process-campaign-batch, etc.) appellent directement https://api.resend.com
// avec la clé `RESEND_API_KEY` stockée dans les secrets Supabase.
// Raisons :
//   1. Une seule façon de parler à Resend dans le projet (cohérence).
//   2. Pas de dépendance au statut Workspace Owner Lovable.
//   3. Pas de refresh OAuth — clé API stable, sous notre contrôle direct.
// Si tu lis ceci en pensant "je vais brancher le gateway", relis ce paragraphe.
//
// Sécurité : le test ne peut être envoyé qu'à l'email de l'admin connecté
// OU aux adresses figurant dans la whitelist CAMPAIGN_TEST_WHITELIST_EMAILS
// (liste d'emails séparés par des virgules, stockée dans les secrets Supabase).
// Le filtre d'exclusion d'équipe (@weid.one/.education/.fr) s'applique aux
// envois en masse, pas aux tests admin (qui sont par définition internes).

import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { getEmailWrapper, getVariantEmailWrapper, francoisLibertRdvCard, type WrapperVariant } from "../_shared/email-templates.ts";
import { markdownToEmailHtml } from "../_shared/markdownToEmailHtml.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RESEND_API = "https://api.resend.com/emails";

interface TestPayload {
  campaignId: string;
  toEmail?: string; // si fourni, doit être dans la whitelist ou être l'email de l'admin
  sampleContactId?: string;
}

function parseWhitelist(envValue: string | undefined): Set<string> {
  if (!envValue) return new Set();
  return new Set(
    envValue
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e.length > 0),
  );
}

const VARIABLE_PATTERN = /\{\{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\}\}/g;

function renderTemplate(input: string, vars: Record<string, string | null | undefined>) {
  if (!input) return "";
  return input.replace(VARIABLE_PATTERN, (m, name) => {
    if (name === "RDV_CARD" || name === "UNSUBSCRIBE_URL") return m;
    const v = vars[name];
    if (v === undefined || v === null || String(v).trim() === "") return "";
    return String(v);
  });
}

function injectRdvCard(html: string, cardHtml: string, include: boolean): string {
  const TOKEN = /\{\{\s*RDV_CARD\s*\}\}/g;
  if (!include) return html.replace(TOKEN, "");
  if (TOKEN.test(html)) {
    return html
      .replace(/<p[^>]*>\s*\{\{\s*RDV_CARD\s*\}\}\s*<\/p>/g, cardHtml)
      .replace(TOKEN, cardHtml);
  }
  return html + cardHtml;
}

// Conversion Markdown → HTML inline-stylisé déléguée à markdownToEmailHtml.

async function makeUnsubscribeToken(contactId: string, campaignId: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const payload = `${contactId}|${campaignId}`;
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  const sigHex = Array.from(new Uint8Array(sigBuf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return btoa(`${payload}|${sigHex}`).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function injectUnsubscribeFooter(html: string, unsubUrl: string): string {
  if (html.includes("{{UNSUBSCRIBE_URL}}")) {
    return html.replaceAll("{{UNSUBSCRIBE_URL}}", unsubUrl);
  }
  const footer = `
    <p style="text-align:center;color:#999;font-size:11px;margin-top:30px;font-family:Georgia,serif;">
      <a href="${unsubUrl}" style="color:#999;text-decoration:underline;">Se désinscrire</a>
    </p>`;
  if (html.includes("</body>")) return html.replace("</body>", `${footer}</body>`);
  return html + footer;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      console.error("RESEND_API_KEY non configurée");
      return new Response(
        JSON.stringify({ error: "RESEND_API_KEY non configurée côté serveur" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // 1. Auth — l'utilisateur doit être connecté ET admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Authentification requise" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user?.email) {
      return new Response(JSON.stringify({ error: "Token invalide" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Accès admin requis" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminEmail = userData.user.email;

    // 2. Payload
    const { campaignId, toEmail, sampleContactId } = (await req.json()) as TestPayload;
    if (!campaignId) {
      return new Response(JSON.stringify({ error: "campaignId requis" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2b. Vérifier l'autorisation de l'adresse de test
    const whitelistRaw = Deno.env.get("CAMPAIGN_TEST_WHITELIST_EMAILS");
    const whitelist = parseWhitelist(whitelistRaw);
    const testTarget = (toEmail ?? "").trim().toLowerCase();
    const adminEmailLower = adminEmail.toLowerCase();
    const allowedEmails = [adminEmailLower, ...Array.from(whitelist)].filter((v, i, a) => a.indexOf(v) === i);

    if (testTarget && testTarget !== adminEmailLower && !whitelist.has(testTarget)) {
      return new Response(
        JSON.stringify({
          error: `Email de test non autorisé : ${toEmail}`,
          allowed: allowedEmails,
        }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const targetEmail = testTarget && (testTarget === adminEmailLower || whitelist.has(testTarget))
      ? toEmail!.trim()
      : adminEmail;

    // 3. Charger la campagne
    const { data: campaign, error: campErr } = await supabase
      .from("email_campaigns")
      .select("*")
      .eq("id", campaignId)
      .maybeSingle();
    if (campErr || !campaign) {
      return new Response(JSON.stringify({ error: "Campagne introuvable" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 4. Variables d'échantillon (premier contact du segment ou contact explicite)
    let sampleVars: Record<string, string | null> = {
      prenom: "", nom: "", niveau_etudes: "", discipline: "",
      nature_lead: "", artiste_ou_sportif: "", civilite: "",
    };

    if (sampleContactId) {
      const { data: c } = await supabase
        .from("contacts")
        .select("first_name,last_name,classe,discipline_artistique,nature_lead,artiste_ou_sportif,civilite")
        .eq("id", sampleContactId)
        .maybeSingle();
      if (c) {
        sampleVars = {
          prenom: c.first_name ?? "",
          nom: c.last_name ?? "",
          niveau_etudes: c.classe ?? "",
          discipline: c.discipline_artistique ?? "",
          nature_lead: c.nature_lead ?? "",
          artiste_ou_sportif: c.artiste_ou_sportif ?? "",
          civilite: c.civilite ?? "",
        };
      }
    } else {
      const filters = (campaign.segment_filters as any) ?? {};
      const manual = (campaign.manual_recipient_ids as string[] | null) ?? null;
      const { data: rows } = await supabase.rpc("get_campaign_recipients", {
        p_filters: filters,
        p_exclude_recent_days: 7,
        p_manual_recipient_ids: manual,
        p_limit: 1,
        p_offset: 0,
      });
      const first = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
      if (first) {
        sampleVars = {
          prenom: first.first_name ?? "",
          nom: first.last_name ?? "",
          niveau_etudes: first.classe ?? first.niveau_etudes_talent ?? "",
          discipline: first.discipline_artistique ?? first.discipline_talent ?? "",
          nature_lead: first.nature_lead ?? "",
          artiste_ou_sportif: first.artiste_ou_sportif ?? "",
          civilite: "",
        };
      }
    }

    const renderedSubject = renderTemplate(campaign.subject ?? "", sampleVars);
    const renderedBody = renderTemplate(campaign.body_text ?? "", sampleVars);
    const variant = (campaign.wrapper_variant ?? null) as WrapperVariant | null;
    const includeRdv = !!campaign.include_rdv_card;
    const rdvHtml = francoisLibertRdvCard();
    const innerHtml = injectRdvCard(markdownToEmailHtml(renderedBody), rdvHtml, includeRdv);
    const civilite = (sampleVars.civilite ?? "").trim() || undefined;
    const prenom = (sampleVars.prenom ?? "").trim();
    const nom = (sampleVars.nom ?? "").trim();
    let html: string;
    if (variant === 'prepa' || variant === 'talents' || variant === 'talents_artiste') {
      html = getVariantEmailWrapper(innerHtml, variant);
    } else {
      html = getEmailWrapper(innerHtml, prenom, civilite, nom);
    }

    // Footer désabonnement avec token HMAC factice (campaign_id seul, pas de contact réel
    // pour un test admin) — le rendu HTML est identique au mail final.
    const hmacSecret = Deno.env.get("UNSUBSCRIBE_HMAC_SECRET") ?? "test-secret";
    const fakeContactId = `test-${userData.user.id}`;
    const token = await makeUnsubscribeToken(fakeContactId, campaignId, hmacSecret);
    const unsubUrl = `https://weid.education/unsubscribe?t=${token}`;
    html = injectUnsubscribeFooter(html, unsubUrl);

    // 5. Envoi direct via Resend API (PAS le connector gateway — voir header de fichier)
    const resp = await fetch(RESEND_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: `${campaign.from_name} <${campaign.from_email}>`,
        to: [targetEmail],
        subject: `[TEST] ${renderedSubject}`,
        html,
        reply_to: campaign.reply_to || undefined,
        headers: {
          "List-Unsubscribe": `<${unsubUrl}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
        tags: [{ name: "kind", value: "campaign-test" }],
      }),
    });

    const result = await resp.json();
    if (!resp.ok) {
      console.error("Resend error", result);
      return new Response(JSON.stringify({ error: "Échec envoi Resend", detail: result }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    await supabase
      .from("email_campaigns")
      .update({ test_sent_at: new Date().toISOString() })
      .eq("id", campaignId);

    return new Response(
      JSON.stringify({ success: true, resend_id: result.id, sent_to: targetEmail, sample: sampleVars }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("send-campaign-test error", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
