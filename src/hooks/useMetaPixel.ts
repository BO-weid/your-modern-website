// ============================================================
// ÉTAPE 2 — src/hooks/useMetaPixel.ts
// Hook central pour tout le tracking Meta Pixel
// ============================================================

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// ─── Types ────────────────────────────────────────────────────

declare global {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  interface Window {
    fbq: (...args: unknown[]) => void;
  }
}

export interface LeadEventParams {
  programName: string;       // ex: "Prépa MPSI", "Prépa PCSI"
  landingPageSlug: string;   // ex: "prepa-mpsi-2026"
  utmSource?: string;
  utmCampaign?: string;
  utmAdset?: string;
  utmContent?: string;
  value?: number;            // valeur estimée du lead en €
  currency?: string;         // "EUR" par défaut
  contentCategory?: string;  // "Brochure" | "Inscription" — pour Custom Conversions Meta
}

export interface CompleteRegistrationParams {
  programName: string;
  landingPageSlug: string;
  value: number;             // montant payé
  currency?: string;
  orderId?: string;
}

export interface InitiateCheckoutParams {
  programName: string;
  landingPageSlug: string;
  value?: number;
  currency?: string;
  buttonLabel?: string;      // texte du CTA cliqué
}

// ─── Helpers ─────────────────────────────────────────────────

/**
 * Récupère les paramètres UTM depuis l'URL courante, avec persistance en
 * sessionStorage : les UTM ne sont présents que sur l'URL d'arrivée (clic pub),
 * or les conversions sont enregistrées après une navigation SPA (ex: /merci)
 * qui ne conserve pas la query string.
 */
export function getUtmParams(): Record<string, string> {
  const key = 'weid_utm_params';
  const params = new URLSearchParams(window.location.search);
  const fromUrl = {
    utm_source: params.get('utm_source') ?? '',
    utm_medium: params.get('utm_medium') ?? '',
    utm_campaign: params.get('utm_campaign') ?? '',
    utm_adset: params.get('utm_adset') ?? '',
    utm_content: params.get('utm_content') ?? '',
    utm_term: params.get('utm_term') ?? '',
  };
  try {
    if (Object.values(fromUrl).some((v) => v !== '')) {
      sessionStorage.setItem(key, JSON.stringify(fromUrl));
      return fromUrl;
    }
    const stored = sessionStorage.getItem(key);
    if (stored) {
      return { ...fromUrl, ...JSON.parse(stored) };
    }
  } catch {
    // sessionStorage indisponible (navigation privée stricte) → valeurs de l'URL
  }
  return fromUrl;
}

/** Génère un ID de session unique et le persiste en sessionStorage */
export function getSessionId(): string {
  const key = 'weid_session_id';
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem(key, id);
  }
  return id;
}

/** Vérifie que fbq est disponible avant d'appeler */
function safeFbq(
  action: 'init' | 'track' | 'trackCustom',
  event: string,
  params?: Record<string, unknown>
) {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    if (params) {
      window.fbq(action, event, params);
    } else {
      window.fbq(action, event);
    }
  } else {
    console.warn('[MetaPixel] fbq non disponible — pixel non chargé ?');
  }
}

// ─── Hook principal : PageView SPA ───────────────────────────

/**
 * À placer dans ton composant racine (App.tsx ou Layout.tsx).
 * Déclenche fbq('track', 'PageView') à chaque navigation React Router.
 */
export function useMetaPixelPageView() {
  const location = useLocation();

  useEffect(() => {
    safeFbq('track', 'PageView');
  }, [location.pathname, location.search]);
}

// ─── Événements de conversion ────────────────────────────────

/**
 * Lead — événement standard pour TOUTE conversion de formulaire.
 * Différenciation brochure / inscription via content_category :
 *   - content_category: "Brochure" → téléchargement de brochure
 *   - content_category: "Inscription" → inscription stage / candidature
 * Cela permet de créer des Custom Conversions dans Meta Events Manager
 * tout en gardant un signal Lead unifié pour l'optimisation algorithmique.
 */
export function trackLead(params: LeadEventParams) {
  safeFbq('track', 'Lead', {
    content_name: params.programName,
    content_category: params.contentCategory ?? 'Programme prépa',
    content_ids: [params.landingPageSlug],
    value: params.value ?? 0,
    currency: params.currency ?? 'EUR',
    custom_data: {
      landing_page: params.landingPageSlug,
      utm_source: params.utmSource ?? '',
      utm_campaign: params.utmCampaign ?? '',
      utm_adset: params.utmAdset ?? '',
    },
  });
}

/**
 * CompleteRegistration — achat validé ou inscription finalisée
 * À appeler après confirmation de paiement / inscription complète.
 */
export function trackCompleteRegistration(params: CompleteRegistrationParams) {
  safeFbq('track', 'CompleteRegistration', {
    content_name: params.programName,
    content_ids: [params.landingPageSlug],
    value: params.value,
    currency: params.currency ?? 'EUR',
    order_id: params.orderId ?? '',
    status: 'completed',
  });
}

/**
 * InitiateCheckout — clic sur le CTA principal ("Je m'inscris", "Réserver ma place", etc.)
 * À appeler au onClick du bouton CTA de la landing page.
 */
export function trackInitiateCheckout(params: InitiateCheckoutParams) {
  safeFbq('track', 'InitiateCheckout', {
    content_name: params.programName,
    content_ids: [params.landingPageSlug],
    value: params.value ?? 0,
    currency: params.currency ?? 'EUR',
    // Données custom
    custom_data: {
      button_label: params.buttonLabel ?? 'CTA',
      landing_page: params.landingPageSlug,
    },
  });
}

/**
 * Schedule — clic sur un bouton de prise de rendez-vous (Calendly, etc.)
 * Événement STANDARD Meta (fbq('track', 'Schedule')) pour tracker les RDV.
 * Apparaît directement dans Meta Events Manager comme événement standard.
 */
export function trackSchedule(params: {
  programName: string;
  landingPageSlug: string;
  buttonLabel?: string;
}) {
  safeFbq('track', 'Schedule', {
    content_name: params.programName,
    content_ids: [params.landingPageSlug],
    content_category: params.buttonLabel ?? 'Prendre RDV',
  });
}

/**
 * ViewContent — arrivée sur une landing page spécifique
 * À appeler dans le useEffect du composant LandingPage.
 */
export function trackViewContent(programName: string, landingPageSlug: string) {
  safeFbq('track', 'ViewContent', {
    content_name: programName,
    content_type: 'landing_page',
    content_ids: [landingPageSlug],
  });
}
