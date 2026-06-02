// Edge function publique appelée depuis les boutons "où en êtes-vous ?" du mail
// Parcoursup (envoyé aux contacts venus en JPO mais non candidats).
//
// Le contact clique un bouton → on identifie sa fiche via un token signé (HMAC,
// même mécanique que request-meta-brochure), on met à jour sa fiche selon le
// choix, on journalise la réponse, puis on affiche une page (ou on redirige
// vers le Calendly pour la prise de RDV).
//
// 3 choix possibles (param `choice`) :
//   - premiere        → classe = Première, sort de la liste Parcoursup, tag 2027,
//                        page → JPO spéciale Première du 8 juillet
//   - terminale_perdu → classe = Terminale, statut = Perdu (admis ailleurs),
//                        page → "bravo & bonne route"
//   - terminale_rdv   → classe = Terminale, redirection vers le Calendly
//
// Lien signé : impossible de modifier la fiche d'un autre contact.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Headers HTML : empêche un navigateur/proxy de réinterpréter la page.
const htmlHeaders = {
  ...corsHeaders,
  "Content-Type": "text/html; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "no-store",
};

const SITE_URL = "https://weid.education";
const CALENDLY_URL = "https://calendly.com/benedicte-ourbak-weid/30min";
const PORTES_OUVERTES_URL = "https://weid.education/portes-ouvertes";

type Choice = "premiere" | "terminale_perdu" | "terminale_rdv";

// HMAC-SHA256(contactId) tronqué, identique à request-meta-brochure pour
// rester cohérent. Le secret est la service-role key (jamais exposée au client).
async function hmacToken(contactId: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(contactId));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

const isUuid = (s: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

const htmlPage = (title: string, body: string, isError = false): string => `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title} · WeiD</title>
<style>
  body { font-family: Georgia, 'Times New Roman', serif; background:#f8f7f4; margin:0; padding:40px 20px; color:#1a1a2e; }
  .card { max-width: 560px; margin: 60px auto; background:#fff; border-radius: 14px; padding: 48px 36px; box-shadow: 0 8px 30px rgba(0,0,0,0.08); text-align:center; }
  h1 { margin: 0 0 16px 0; font-size: 26px; color: ${isError ? "#a83232" : "#1a1a2e"}; }
  p { font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 14px 0; }
  .icon { font-size: 56px; margin-bottom: 18px; }
  .highlight { margin: 22px 0; padding: 16px 20px; background-color: #faf7f2; border-left: 3px solid #b8860b; border-radius: 6px; text-align:left; }
  .highlight strong { color:#1a1a2e; }
  a.btn { display:inline-block; margin-top: 24px; background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color:#1a365d !important; padding: 12px 26px; border-radius: 8px; text-decoration:none; font-weight:600; }
  .brand { text-align:center; color:#888; font-size:13px; margin-top: 30px; }
</style>
</head>
<body>
  <div class="card">${body}</div>
  <div class="brand">© ${new Date().getFullYear()} WeiD · 67 avenue Raymond Poincaré, 75016 Paris</div>
</body>
</html>`;

const invalidBody = `
  <div class="icon">⚠️</div>
  <h1>Lien invalide</h1>
  <p>Ce lien n'est pas reconnu ou n'est plus actif. Vous pouvez répondre directement à notre email&nbsp;: nous nous occupons de vous personnellement.</p>
  <a class="btn" href="${SITE_URL}">Aller sur weid.education</a>
`;

const premiereBody = (firstName: string) => {
  const hi = firstName ? `Merci ${firstName} !` : "Merci !";
  return `
  <div class="icon">🎓</div>
  <h1>${hi}</h1>
  <p>C'est noté&nbsp;: vous êtes en <strong>première</strong>. Nous reprendrons contact l'an prochain, au bon moment pour vous.</p>
  <div class="highlight">
    <p style="margin:0;">📅 En attendant, nous organisons une <strong>Journée Portes Ouvertes spéciale Première</strong><br>
    le <strong>mercredi 8 juillet 2026, de 18h à 20h30</strong>.</p>
    <p style="margin:8px 0 0 0;">L'occasion idéale de découvrir WeiD sereinement, un an avant Parcoursup.</p>
  </div>
  <a class="btn" href="${PORTES_OUVERTES_URL}">Réserver ma place le 8 juillet</a>
`;
};

const perduBody = (firstName: string) => {
  const hi = firstName ? `Bravo ${firstName} !` : "Bravo !";
  return `
  <div class="icon">🎉</div>
  <h1>${hi}</h1>
  <p>Nous sommes sincèrement heureux que vous ayez obtenu le vœu que vous vouliez. C'est une belle réussite&nbsp;: profitez-en pleinement.</p>
  <p>Nous gardons un très bon souvenir de votre passage à WeiD. Si jamais vos projets évoluent, notre porte restera ouverte.</p>
  <p>Une très belle continuation à vous. 🙌</p>
  <a class="btn" href="${SITE_URL}">Découvrir WeiD</a>
`;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const htmlResp = (title: string, body: string, isError: boolean, status: number) =>
    new Response(htmlPage(title, body, isError), { status, headers: htmlHeaders });

  const url = new URL(req.url);
  const contactId = url.searchParams.get("c") || "";
  const token = url.searchParams.get("t") || "";
  const choice = (url.searchParams.get("choice") || "") as Choice;

  const validChoice = choice === "premiere" || choice === "terminale_perdu" || choice === "terminale_rdv";
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  if (!isUuid(contactId) || !token || !validChoice) {
    return htmlResp("Lien invalide", invalidBody, true, 400);
  }

  const expected = await hmacToken(contactId, secret);
  if (expected !== token) {
    return htmlResp("Lien invalide", invalidBody, true, 400);
  }

  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, secret);

    const { data: contact, error: cErr } = await admin
      .from("contacts")
      .select("id, first_name, tags")
      .eq("id", contactId)
      .maybeSingle();

    if (cErr || !contact) {
      return htmlResp("Lien introuvable", invalidBody, true, 404);
    }

    const firstName = (contact as any).first_name || "";
    const now = new Date().toISOString();
    const tags = new Set<string>(((contact as any).tags as string[] | null) || []);

    let updates: Record<string, unknown> = {};
    let logValue = "";

    if (choice === "premiere") {
      tags.add("À recontacter 2027");
      updates = {
        classe: "Première",
        is_priority: false,
        priority_dismissed_at: now,
        tags: Array.from(tags),
      };
      logValue = "Première : à recontacter l'an prochain";
    } else if (choice === "terminale_perdu") {
      tags.add("Admis ailleurs (Parcoursup)");
      updates = {
        classe: "Terminale",
        status: "lost",
        tags: Array.from(tags),
      };
      logValue = "Terminale : admis ailleurs (perdu)";
    } else {
      // terminale_rdv
      updates = { classe: "Terminale" };
      logValue = "Terminale : souhaite échanger (RDV Calendly)";
    }

    const { error: upErr } = await admin.from("contacts").update(updates as any).eq("id", contactId);
    if (upErr) throw upErr;

    await admin.from("contact_activity_logs").insert({
      contact_id: contactId,
      action_type: "parcoursup_self_classification",
      new_value: logValue,
      notes: "Réponse du contact via le mail Parcoursup",
      metadata: { choice, source: "email_parcoursup" },
    } as any);

    if (choice === "terminale_rdv") {
      return Response.redirect(CALENDLY_URL, 302);
    }
    if (choice === "premiere") {
      return htmlResp("Merci !", premiereBody(firstName), false, 200);
    }
    return htmlResp("Bravo et bonne route !", perduBody(firstName), false, 200);
  } catch (e: any) {
    console.error("parcoursup-response error", e);
    return htmlResp("Erreur", `
      <div class="icon">⚠️</div>
      <h1>Une erreur est survenue</h1>
      <p>Merci de réessayer dans un instant, ou de répondre directement à notre email.</p>
    `, true, 500);
  }
});
