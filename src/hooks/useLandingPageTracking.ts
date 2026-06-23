// src/hooks/useLandingPageTracking.ts
// Hook tout-en-un pour chaque landing page.
// Gère : session Supabase + événements Meta + UTM + scroll + temps passé

import { useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  getUtmParams,
  getSessionId,
  trackViewContent,
  trackLead,
  trackInitiateCheckout,
  trackCompleteRegistration,
  type LeadEventParams,
  type CompleteRegistrationParams,
  type InitiateCheckoutParams,
} from './useMetaPixel';

// ─── Types ────────────────────────────────────────────────────

/**
 * type: 'brochure'    → CTA = téléchargement de doc, événement Meta = Lead
 * type: 'paid'        → CTA = achat / réservation payante, événement Meta = InitiateCheckout
 * type: 'inscription' → CTA = inscription gratuite, événement Meta = Lead
 */
type LandingPageType = 'brochure' | 'paid' | 'inscription';

interface LandingPageTrackingOptions {
  /** Identifiant unique de la landing page. Ex: "prepa-scientifique", "stage-ete-2026" */
  landingPageSlug: string;
  /** Nom lisible du programme. Ex: "Prépa MPSI", "Stage été Terminale" */
  programName: string;
  /**
   * Type de landing page — détermine l'événement Meta du bouton CTA.
   * Par défaut : 'brochure'
   *
   * 'brochure'    → formulaire de téléchargement → Meta event: Lead
   * 'paid'        → achat / stage payant → Meta event: InitiateCheckout
   * 'inscription' → inscription sans paiement → Meta event: Lead
   */
  landingPageType?: LandingPageType;
}

// ─── Hook ─────────────────────────────────────────────────────

export function useLandingPageTracking({
  landingPageSlug,
  programName,
  landingPageType = 'brochure',
}: LandingPageTrackingOptions) {
  const sessionId = getSessionId();
  const utmParams = getUtmParams();
  const startTimeRef = useRef<number>(Date.now());
  const maxScrollRef = useRef<number>(0);
  const sessionCreatedRef = useRef<boolean>(false);
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── 1. Création de la session + ViewContent Meta ───────────
  useEffect(() => {
    if (sessionCreatedRef.current) return;
    sessionCreatedRef.current = true;

    trackViewContent(programName, landingPageSlug);

    supabase.from('lp_sessions').insert({
      session_id: sessionId,
      landing_page_slug: landingPageSlug,
      program_name: programName,
      utm_source: utmParams.utm_source,
      utm_medium: utmParams.utm_medium,
      utm_campaign: utmParams.utm_campaign,
      utm_adset: utmParams.utm_adset,
      utm_content: utmParams.utm_content,
      utm_term: utmParams.utm_term,
      referrer: document.referrer,
      user_agent: navigator.userAgent,
    });

    supabase.from('lp_events').insert({
      session_id: sessionId,
      landing_page_slug: landingPageSlug,
      event_type: 'view_content',
      meta_event_fired: true,
    });
  }, [landingPageSlug, programName]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── 2. Scroll depth ────────────────────────────────────────
  useEffect(() => {
    const THRESHOLDS = [25, 50, 75, 100];
    const fired = new Set<number>();

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;

      const pct = Math.round((scrollTop / docHeight) * 100);
      maxScrollRef.current = Math.max(maxScrollRef.current, pct);

      THRESHOLDS.forEach((threshold) => {
        if (pct >= threshold && !fired.has(threshold)) {
          fired.add(threshold);
          supabase.from('lp_events').insert({
            session_id: sessionId,
            landing_page_slug: landingPageSlug,
            event_type: 'scroll_depth',
            event_label: `${threshold}%`,
          });
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [landingPageSlug, sessionId]);

  // ── 3. Heartbeat toutes les 30s ────────────────────────────
  useEffect(() => {
    heartbeatRef.current = setInterval(() => {
      const seconds = Math.round((Date.now() - startTimeRef.current) / 1000);
      supabase.rpc('update_session_time', {
        p_session_id: sessionId,
        p_seconds: seconds,
        p_scroll_pct: maxScrollRef.current,
        p_bounce: false,
      });
    }, 30_000);

    return () => {
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
    };
  }, [sessionId]);

  // ── 4. Mise à jour au départ de la page ────────────────────
  useEffect(() => {
    const handleBeforeUnload = () => {
      const seconds = Math.round((Date.now() - startTimeRef.current) / 1000);
      const payload = JSON.stringify({
        p_session_id: sessionId,
        p_seconds: seconds,
        p_scroll_pct: maxScrollRef.current,
      });
      navigator.sendBeacon(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/session-update`,
        payload
      );
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [sessionId]);

  // ── 5. Fonctions exposées ──────────────────────────────────

  /**
   * À appeler au onClick du bouton CTA principal.
   *
   * Comportement selon landingPageType :
   * - 'brochure' ou 'inscription' → fire Meta Lead (l'intention = remplir le formulaire)
   * - 'paid'                      → fire Meta InitiateCheckout (l'intention = payer)
   */
  const onCtaClick = useCallback(
    (buttonLabel: string = 'CTA principal') => {

      if (landingPageType === 'paid') {
        // LP avec paiement → InitiateCheckout
        trackInitiateCheckout({
          programName,
          landingPageSlug,
          buttonLabel,
        } satisfies InitiateCheckoutParams);
      } else {
        // LP brochure ou inscription → Lead (clic = intention de remplir)
        trackLead({
          programName,
          landingPageSlug,
          utmSource: utmParams.utm_source,
          utmCampaign: utmParams.utm_campaign,
          utmAdset: utmParams.utm_adset,
        });
      }

      supabase.from('lp_events').insert({
        session_id: sessionId,
        landing_page_slug: landingPageSlug,
        event_type: 'cta_click',
        event_label: buttonLabel,
        meta_event_fired: true,
      });

      supabase.rpc('update_session_time', {
        p_session_id: sessionId,
        p_seconds: Math.round((Date.now() - startTimeRef.current) / 1000),
        p_bounce: false,
      });
    },
    [programName, landingPageSlug, sessionId, utmParams, landingPageType]
  );

  /**
   * À appeler après soumission réussie du formulaire.
   * Toujours un événement Lead, quel que soit le type de LP.
   */
  const onLeadSubmit = useCallback(
    (extra?: Partial<LeadEventParams>) => {
      trackLead({
        programName,
        landingPageSlug,
        // Distingue le VRAI téléchargement de brochure (envoi du formulaire) des clics CTA,
        // qui eux gardent la catégorie par défaut. Permet une Custom Conversion Meta
        // « Lead + content_category = Brochure » = uniquement les téléchargements.
        contentCategory: landingPageType === 'inscription' ? 'Inscription' : 'Brochure',
        utmSource: utmParams.utm_source,
        utmCampaign: utmParams.utm_campaign,
        utmAdset: utmParams.utm_adset,
        ...extra,
      });

      supabase.from('lp_events').insert({
        session_id: sessionId,
        landing_page_slug: landingPageSlug,
        event_type: 'lead',
        meta_event_fired: true,
      });

      supabase.from('lp_conversions').insert({
        session_id: sessionId,
        landing_page_slug: landingPageSlug,
        program_name: programName,
        conversion_type: 'lead',
        value: extra?.value ?? 0,
        utm_source: utmParams.utm_source,
        utm_campaign: utmParams.utm_campaign,
        utm_adset: utmParams.utm_adset,
      });
    },
    [programName, landingPageSlug, sessionId, utmParams, landingPageType]
  );

  /**
   * À appeler après confirmation de paiement Stripe.
   * Pour les LP de type 'paid' uniquement.
   */
  const onRegistrationComplete = useCallback(
    (params: Pick<CompleteRegistrationParams, 'value' | 'orderId'>) => {
      trackCompleteRegistration({
        programName,
        landingPageSlug,
        value: params.value,
        orderId: params.orderId,
      });

      supabase.from('lp_events').insert({
        session_id: sessionId,
        landing_page_slug: landingPageSlug,
        event_type: 'complete_registration',
        event_value: params.value,
        meta_event_fired: true,
      });

      supabase.from('lp_conversions').insert({
        session_id: sessionId,
        landing_page_slug: landingPageSlug,
        program_name: programName,
        conversion_type: 'complete_registration',
        value: params.value,
        order_id: params.orderId ?? '',
        utm_source: utmParams.utm_source,
        utm_campaign: utmParams.utm_campaign,
        utm_adset: utmParams.utm_adset,
      });
    },
    [programName, landingPageSlug, sessionId, utmParams]
  );

  return { onCtaClick, onLeadSubmit, onRegistrationComplete };
}

// ─── Exemples d'utilisation ───────────────────────────────────
//
// LP brochure (défaut) :
// useLandingPageTracking({ landingPageSlug: 'prepa-scientifique', programName: 'Prépa MPSI' })
//
// LP stage payant :
// useLandingPageTracking({ landingPageSlug: 'stage-ete-2026', programName: 'Stage été', landingPageType: 'paid' })
//
// LP inscription gratuite :
// useLandingPageTracking({ landingPageSlug: 'jpo-mars-2026', programName: 'JPO Mars', landingPageType: 'inscription' })
