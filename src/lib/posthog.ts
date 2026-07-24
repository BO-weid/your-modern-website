// ============================================================
// PostHog — Session replay + analytics (hébergement EU)
// ------------------------------------------------------------
// Permet d'enregistrer la navigation des visiteurs (parcours,
// clics, pages de sortie) sur le site public, afin d'analyser
// les comportements formation par formation.
//
// RGPD :
//  - n'est JAMAIS initialisé sans le consentement « Analytiques »
//    (branché dans src/components/CookieConsent.tsx),
//  - masque toutes les saisies de formulaire (maskAllInputs),
//  - ne crée pas de profil pour les visiteurs anonymes,
//  - n'enregistre jamais la zone /admin authentifiée.
//
// La clé PostHog est une clé PUBLIQUE (publishable) : son
// exposition côté client est normale et sans risque — elle est
// donc intégrée en dur ci-dessous (comme les pixel IDs Meta),
// car la variable d'env n'est pas configurée dans le build
// Lovable. VITE_PUBLIC_POSTHOG_KEY reste prioritaire si définie.
// ============================================================

import posthog from 'posthog-js';

// Projet « Default project » (ID 205768), organisation WeiD, EU Cloud.
const DEFAULT_POSTHOG_KEY = 'phc_ztogSTQEoQQ4uZbHBY2wraGiwvnmaDo6FEAygagtgFMj';

const POSTHOG_KEY =
  (import.meta.env.VITE_PUBLIC_POSTHOG_KEY as string | undefined) ??
  DEFAULT_POSTHOG_KEY;
const POSTHOG_HOST =
  (import.meta.env.VITE_PUBLIC_POSTHOG_HOST as string | undefined) ??
  'https://eu.i.posthog.com';

// Préfixes de routes jamais enregistrées (zone admin authentifiée).
export const POSTHOG_EXCLUDED_PREFIXES = ['/admin'];

let initialized = false;

export const isPostHogReady = () => initialized;

export const isExcludedPath = (pathname: string) =>
  POSTHOG_EXCLUDED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

/**
 * Initialise PostHog une seule fois.
 * Appelé uniquement après consentement « Analytiques » du visiteur.
 * No-op silencieux si aucune clé n'est configurée.
 */
export const initPostHog = () => {
  if (initialized || typeof window === 'undefined') return;
  if (!POSTHOG_KEY) return;

  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    person_profiles: 'identified_only', // visiteurs anonymes : aucun profil créé
    capture_pageview: false,            // pageviews gérés par PostHogTracker (SPA)
    autocapture: true,                  // clics, rage-clicks, éléments
    disable_session_recording: false,
    session_recording: {
      maskAllInputs: true,              // masque toutes les saisies (RGPD)
      maskTextSelector: '[data-ph-mask]',
    },
    // Filet de sécurité : ne jamais remonter d'événement depuis l'admin.
    before_send: (event) => {
      if (event && isExcludedPath(window.location.pathname)) return null;
      return event;
    },
  });

  // Si l'on démarre sur une route exclue, on coupe l'enregistrement.
  if (isExcludedPath(window.location.pathname)) {
    posthog.stopSessionRecording();
  }

  initialized = true;
};

/** Coupe PostHog si le visiteur retire son consentement analytique. */
export const disablePostHog = () => {
  if (!initialized) return;
  posthog.stopSessionRecording();
  posthog.opt_out_capturing();
};

export { posthog };
