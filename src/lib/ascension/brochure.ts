/*
  Capture des leads « brochure » d'Ascension.

  Les demandes de brochure sont envoyées au CRM de WeiD Education (Supabase), via
  sa fonction serveur `send-brochure` — exactement celle du site principal. Elle
  crée le contact, journalise l'interaction et envoie la brochure par email. On
  tague l'origine `form_source: "ascension"` pour retrouver/filtrer ces leads
  dans le CRM.

  ⚠️ URL + clé anon = PUBLIQUES par conception (elles vivent déjà dans le
  navigateur sur weid.education). Aucun secret ici. Surchargeables par variables
  d'environnement Vite (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) au déploiement.

  ✅ CRM confirmé fonctionnel (test Bénédicte, 8/6) : le programme
     `ascension-prepa-2a` est bien reconnu par `send-brochure`, le lead arrive
     dans le CRM WeiD et l'email de confirmation part bien AUX COULEURS
     ASCENSION (maquette = public/apercu/email-ascension.html).
*/

import { getAttribution } from "@/lib/ascension/tracking";

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ?? "https://wvzpjqdhsriwyhzizind.supabase.co";

const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2enBqcWRoc3Jpd3loeml6aW5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NTYyODIsImV4cCI6MjA4MTUzMjI4Mn0.Q-SdSIbcjUZpaBNMVlpCRh8hvqN-k6am5Q3_L20GHZw";

// ⚠️ Slug provisoire — à confirmer avec Simon (cf. en-tête).
export const ASCENSION_BROCHURE_PROGRAM = "ascension-prepa-2a";

export const ASCENSION_FORM_SOURCE = "ascension";

export type Profil = "carre" | "cube" | "";

export type BrochureLead = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profil?: Profil;
  comments?: string;
};

function profilLabel(profil: Profil | undefined): string | null {
  if (profil === "carre") return "Carré (1ʳᵉ tentative)";
  if (profil === "cube") return "Cube (retente le concours)";
  return null;
}

/*
  POST bas niveau vers la fonction CRM `send-brochure`. Tous nos formulaires
  (brochure ET demande de rappel) passent par cette même fonction : elle crée le
  contact dans le CRM WeiD, journalise l'interaction et envoie l'email. On
  centralise ici l'appel + la gestion d'erreur pour rester DRY et garantir un
  comportement identique partout.
*/
async function postToCrm(payload: {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  program: string;
  form_source: string;
  comments?: string;
}): Promise<void> {
  // Attribution de campagne (utm_* + fbclid, mémorisée à l'arrivée sur le
  // site) : send-brochure la reporte sur le contact et l'interaction, ce qui
  // permet de relier chaque lead du CRM à sa campagne Meta.
  const attribution = getAttribution();

  const res = await fetch(`${SUPABASE_URL}/functions/v1/send-brochure`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({
      ...payload,
      utm_source: attribution.utm_source ?? null,
      utm_medium: attribution.utm_medium ?? null,
      utm_campaign: attribution.utm_campaign ?? null,
      utm_content: attribution.utm_content ?? null,
      fbclid: attribution.fbclid ?? null,
    }),
  });

  if (!res.ok) {
    // Détail technique pour nous (visible en console pendant la phase de câblage),
    // message générique pour l'utilisateur côté composant.
    let detail = `send-brochure a répondu ${res.status}`;
    try {
      const data = await res.json();
      if (data?.error) detail = data.error;
    } catch {
      /* réponse non-JSON */
    }
    console.error("[crm] échec de l'envoi :", detail);
    throw new Error("L'envoi n'a pas abouti. Réessayez dans un instant.");
  }
}

export async function requestBrochure(lead: BrochureLead): Promise<void> {
  const label = profilLabel(lead.profil);
  const comments = [label ? `Profil : ${label}` : null, lead.comments?.trim() || null]
    .filter(Boolean)
    .join("\n");

  await postToCrm({
    first_name: lead.firstName,
    last_name: lead.lastName,
    email: lead.email,
    phone: lead.phone,
    program: ASCENSION_BROCHURE_PROGRAM,
    form_source: ASCENSION_FORM_SOURCE,
    comments: comments || undefined,
  });
}

/*
  Demande de rappel (« Être rappelé ») — page « Comment nous rejoindre ».
  Même CRM que la brochure (fonction `send-brochure`, programme reconnu
  `ascension-prepa-2a`, source `ascension`) : le lead arrive dans le CRM WeiD.
  On préfixe les commentaires par « DEMANDE DE RAPPEL » pour que l'équipe
  distingue tout de suite ces contacts des demandes de brochure.
*/
export type CallbackLead = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profil?: Profil;
  preferredTime?: string;
};

export async function requestCallback(lead: CallbackLead): Promise<void> {
  const label = profilLabel(lead.profil);
  const comments = [
    "DEMANDE DE RAPPEL (page « Comment nous rejoindre »)",
    label ? `Profil : ${label}` : null,
    lead.preferredTime?.trim() ? `Disponibilités : ${lead.preferredTime.trim()}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  await postToCrm({
    first_name: lead.firstName,
    last_name: lead.lastName,
    email: lead.email,
    phone: lead.phone,
    program: ASCENSION_BROCHURE_PROGRAM,
    form_source: ASCENSION_FORM_SOURCE,
    comments,
  });
}
