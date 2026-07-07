/*
  Tracking Meta (pixel) du sous-site Ascension.

  Le pixel global WeiD (1316145582781993) est initialisé dans index.html — le
  même bundle sert weid.education ET ascension.weid.education. Mais la coque
  Ascension a son PROPRE BrowserRouter, monté AVANT le composant du site
  principal qui déclenche les PageView : sans ce module, Meta ne voit AUCUN
  événement navigateur depuis le sous-domaine (ni PageView, ni Lead) et ne peut
  donc pas optimiser une campagne.

  Trois responsabilités, volontairement minimales :
  1. rememberAttribution() — à l'arrivée, mémorise utm_* + fbclid en
     sessionStorage : le visiteur qui atterrit sur /lp/ascension puis navigue
     vers « Comment nous rejoindre » garde son attribution.
  2. getAttribution() — URL courante en priorité, sessionStorage en repli ;
     consommé par postToCrm (brochure.ts) pour que chaque lead arrive au CRM
     avec sa source de campagne.
  3. trackAscensionLead() / trackAscensionViewContent() — événements STANDARD
     Meta (Lead, ViewContent), mêmes conventions que le site principal
     (src/hooks/useMetaPixel.ts) : content_ids = ['ascension'] pour pouvoir
     créer une Custom Conversion « Lead Ascension » dans l'Events Manager.
*/

const STORAGE_KEY = "ascension_attribution";

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
] as const;

export type Attribution = Partial<Record<(typeof UTM_KEYS)[number], string>>;

function readFromUrl(): Attribution {
  const params = new URLSearchParams(window.location.search);
  const out: Attribution = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) out[key] = value;
  }
  return out;
}

/* À appeler une fois au montage de la coque : si l'URL porte une attribution
   (arrivée depuis une pub), on l'enregistre pour toute la session. */
export function rememberAttribution(): void {
  try {
    const fromUrl = readFromUrl();
    if (Object.keys(fromUrl).length === 0) return;
    const stored = getStoredAttribution();
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...stored, ...fromUrl }));
  } catch {
    /* sessionStorage indisponible (navigation privée stricte) : tant pis,
       l'attribution retombera sur l'URL courante. */
  }
}

function getStoredAttribution(): Attribution {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Attribution) : {};
  } catch {
    return {};
  }
}

export function getAttribution(): Attribution {
  return { ...getStoredAttribution(), ...readFromUrl() };
}

/* fbq est injecté par index.html ; on ne présume jamais de sa présence
   (bloqueurs de pub, noscript). */
function safeFbq(event: string, params: Record<string, unknown>): void {
  const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
  if (typeof fbq === "function") fbq("track", event, params);
}

/* Arrivée sur la landing (/lp/ascension). */
export function trackAscensionViewContent(): void {
  safeFbq("ViewContent", {
    content_name: "WeiD Ascension",
    content_type: "landing_page",
    content_ids: ["ascension"],
  });
}

/* Clic sur « Prendre rendez-vous » (lemcal). Événement STANDARD Meta
   `Schedule` : visible tel quel dans l'Events Manager, utilisable comme
   conversion secondaire. */
export function trackAscensionSchedule(buttonLabel: string): void {
  safeFbq("Schedule", {
    content_name: "WeiD Ascension",
    content_ids: ["ascension"],
    content_category: buttonLabel,
  });
}

/* Conversion : formulaire brochure ou demande de rappel envoyé.
   content_category distingue les deux funnels pour les Custom Conversions,
   tout en gardant un signal Lead unifié pour l'algorithme. */
export function trackAscensionLead(kind: "brochure" | "rappel"): void {
  const attribution = getAttribution();
  safeFbq("Lead", {
    content_name: "WeiD Ascension",
    content_category: kind === "brochure" ? "Brochure" : "Demande de rappel",
    content_ids: ["ascension"],
    value: 0,
    currency: "EUR",
    custom_data: {
      utm_source: attribution.utm_source ?? "",
      utm_campaign: attribution.utm_campaign ?? "",
      utm_content: attribution.utm_content ?? "",
    },
  });
}
