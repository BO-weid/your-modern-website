/**
 * Balise Google Ads (gtag) + suivi des conversions.
 *
 * L'identifiant est en dur comme le pixel Meta (index.html) : les variables
 * d'environnement ne sont pas disponibles dans le build Lovable.
 * Le chargement est déclenché par CookieConsent uniquement après consentement
 * « marketing » ; sans consentement, trackGoogleAdsConversion est un no-op.
 */

const GOOGLE_ADS_TAG_ID = 'AW-11017148979';

const CONVERSION_LABELS = {
  /** Formulaire /candidature envoyé avec succès (action « Candidature envoyée »). */
  candidature: 'VQ2MCPLUpNQcELO0sYUp',
} as const;

type ConversionName = keyof typeof CONVERSION_LABELS;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Injecte gtag.js et configure la balise Google Ads. Idempotent. */
export function initGoogleAdsTag() {
  if (typeof window === 'undefined') return;
  if (document.getElementById('google-ads-tag')) return;

  const script = document.createElement('script');
  script.id = 'google-ads-tag';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_TAG_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
  }
  window.gtag('js', new Date());
  window.gtag('config', GOOGLE_ADS_TAG_ID);
}

/**
 * Envoie une conversion Google Ads. Sans effet si la balise n'est pas
 * chargée (consentement marketing refusé).
 */
export function trackGoogleAdsConversion(name: ConversionName) {
  if (typeof window === 'undefined' || !window.gtag) return;
  if (!document.getElementById('google-ads-tag')) return;

  window.gtag('event', 'conversion', {
    send_to: `${GOOGLE_ADS_TAG_ID}/${CONVERSION_LABELS[name]}`,
  });
}
