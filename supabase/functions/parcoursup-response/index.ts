// Edge function publique appelée depuis les boutons "où en êtes-vous ?" du mail
// Parcoursup (envoyé aux contacts venus en JPO mais non candidats).
//
// Le contact clique un bouton → on identifie sa fiche via un token signé (HMAC,
// même mécanique que request-meta-brochure), on met à jour sa fiche selon le
// choix, on journalise la réponse, puis on REDIRIGE vers une page du site.
//
// Important : le domaine *.supabase.co/functions force le Content-Type des
// réponses HTML en text/plain (sécurité anti-XSS), donc on ne peut pas afficher
// une page rendue directement depuis la fonction. On redirige (302) vers le
// site weid.education, qui sert le HTML correctement.
//
// 5 choix possibles (param `choice`) :
//   - premiere             → classe = Première, sort de la liste Parcoursup, tag 2027,
//                            redirige → /merci-parcoursup?reponse=premiere
//   - terminale_perdu      → classe = Terminale, statut = Perdu (admis ailleurs),
//                            redirige → /merci-parcoursup?reponse=perdu
//   - terminale_rdv        → classe = Terminale, redirige → Calendly (mail Parcoursup)
//   - terminale_candidature → classe = Terminale, redirige → formulaire de candidature
//                            (mail brochure : le lead veut candidater)
//   - jpo_inscription      → tag "JPO demandée" (mail brochure), redirige → /portes-ouvertes
//
// Lien signé : impossible de modifier la fiche d'un autre contact.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SITE_URL = "https://weid.education";
const MERCI_URL = `${SITE_URL}/merci-parcoursup`;
const CALENDLY_URL = "https://calendly.com/benedicte-ourbak-weid/30min";
const PORTES_OUVERTES_URL = `${SITE_URL}/portes-ouvertes`;
const CANDIDATURE_URL = `${SITE_URL}/candidature`;

type Choice = "premiere" | "terminale_perdu" | "terminale_rdv" | "terminale_candidature" | "jpo_inscription" | "abandon_candidature";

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

// Redirige vers la page de remerciement du site avec la réponse en paramètre.
const merci = (reponse: string, firstName = "") => {
  const params = new URLSearchParams({ reponse });
  if (firstName) params.set("prenom", firstName);
  return Response.redirect(`${MERCI_URL}?${params.toString()}`, 302);
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const url = new URL(req.url);
  const contactId = url.searchParams.get("c") || "";
  const token = url.searchParams.get("t") || "";
  const choice = (url.searchParams.get("choice") || "") as Choice;

  const validChoice = choice === "premiere" || choice === "terminale_perdu" || choice === "terminale_rdv" || choice === "terminale_candidature" || choice === "jpo_inscription" || choice === "abandon_candidature";
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  if (!isUuid(contactId) || !token || !validChoice) {
    return merci("invalide");
  }

  const expected = await hmacToken(contactId, secret);
  if (expected !== token) {
    return merci("invalide");
  }

  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, secret);

    const { data: contact, error: cErr } = await admin
      .from("contacts")
      .select("id, first_name, tags")
      .eq("id", contactId)
      .maybeSingle();

    if (cErr || !contact) {
      return merci("invalide");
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
    } else if (choice === "jpo_inscription") {
      // Mail brochure : le contact veut s'inscrire à une JPO. On ne touche ni à
      // la classe ni au statut (on ne sait pas où il en est), on pose juste un
      // tag de suivi avant de le rediriger vers la page d'inscription JPO.
      tags.add("JPO demandée");
      updates = { tags: Array.from(tags) };
      logValue = "Souhaite s'inscrire à une journée portes ouvertes";
    } else if (choice === "terminale_candidature") {
      // Mail brochure : le lead en terminale veut savoir comment candidater.
      // On le classe en Terminale et on le redirige vers le formulaire de
      // candidature du site (et non vers Calendly).
      updates = { classe: "Terminale" };
      logValue = "Terminale : souhaite candidater (→ formulaire de candidature)";
    } else if (choice === "abandon_candidature") {
      // Mail "candidature partielle" : le lead clique "je ne veux pas poursuivre".
      // On le marque "Perdu" (côté contact) ET on traite ses candidatures en cours
      // plus bas (brochure_follow_ups + candidatures), voir bloc dédié après l'update.
      tags.add("Candidature abandonnée (Parcoursup)");
      updates = { tags: Array.from(tags) };
      logValue = "Ne souhaite pas poursuivre sa candidature (post-Parcoursup)";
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

    if (choice === "abandon_candidature") {
      // 1) "Perdu" dans l'onglet Priorité Parcoursup = brochure_follow_ups.call_status.
      //    (Le statut "Perdu" de cet onglet se lit sur la fiche de suivi, PAS sur
      //    contacts.status — d'où l'écriture ici plutôt que sur le contact.)
      const { data: existingFu } = await admin
        .from("brochure_follow_ups")
        .select("id")
        .eq("contact_id", contactId)
        .limit(1);
      if (existingFu && existingFu.length > 0) {
        await admin.from("brochure_follow_ups").update({ call_status: "lost" }).eq("contact_id", contactId);
      } else {
        await admin.from("brochure_follow_ups").insert({ contact_id: contactId, call_status: "lost" } as any);
      }
      // 2) Candidature(s) en cours → "abandonné" (onglet Candidatures).
      await admin
        .from("candidatures")
        .update({ status: "abandonne" } as any)
        .eq("contact_id", contactId)
        .eq("status", "en_cours");
      return merci("abandon", firstName);
    }

    if (choice === "terminale_rdv") {
      return Response.redirect(CALENDLY_URL, 302);
    }
    if (choice === "terminale_candidature") {
      return Response.redirect(CANDIDATURE_URL, 302);
    }
    if (choice === "jpo_inscription") {
      return Response.redirect(PORTES_OUVERTES_URL, 302);
    }
    if (choice === "premiere") {
      return merci("premiere", firstName);
    }
    return merci("perdu", firstName);
  } catch (e: any) {
    console.error("parcoursup-response error", e);
    return merci("erreur");
  }
});
