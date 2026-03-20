// src/hooks/useLandingPageTracking.ts
// Hook tout-en-un à utiliser dans chaque composant landing page.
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

interface LandingPageTrackingOptions {
  /** Identifiant unique de la landing page, ex: "prepa-mpsi-2026", "stage-intensif-ete" */
  landingPageSlug: string;
  /** Nom lisible du programme, ex: "Prépa MPSI", "Stage intensif été", "Terminale Maths" */
  programName: string;
}

// ─── Hook ─────────────────────────────────────────────────────

export function useLandingPageTracking({
  landingPageSlug,
  programName,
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

    // Meta Pixel : arrivée sur la landing page
    trackViewContent(programName, landingPageSlug);

    // Supabase : enregistrement de la session avec les UTM
    (supabase.from('lp_sessions') as any).insert({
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

    // Supabase : événement ViewContent
    (supabase.from('lp_events') as any).insert({
      session_id: sessionId,
      landing_page_slug: landingPageSlug,
      event_type: 'view_content',
      meta_event_fired: true,
    });
  }, [landingPageSlug, programName]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── 2. Tracking scroll depth (25%, 50%, 75%, 100%) ────────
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
          (supabase.from('lp_events') as any).insert({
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

  // ── 3. Heartbeat toutes les 30s : mise à jour du temps ────
  useEffect(() => {
    heartbeatRef.current = setInterval(() => {
      const seconds = Math.round((Date.now() - startTimeRef.current) / 1000);
      (supabase.rpc as any)('update_session_time', {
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

  // ── 4. Mise à jour finale quand l'utilisateur quitte ──────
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

  // ── 5. Fonctions exposées au composant ─────────────────────

  /**
   * À appeler au onClick de ton bouton CTA principal.
   * Ex: <button onClick={() => onCtaClick("Je réserve ma place")}>
   */
  const onCtaClick = useCallback(
    (buttonLabel: string = 'CTA principal') => {
      trackInitiateCheckout({
        programName,
        landingPageSlug,
        buttonLabel,
      } satisfies InitiateCheckoutParams);

      (supabase.from('lp_events') as any).insert({
        session_id: sessionId,
        landing_page_slug: landingPageSlug,
        event_type: 'cta_click',
        event_label: buttonLabel,
        meta_event_fired: true,
      });

      (supabase.rpc as any)('update_session_time', {
        p_session_id: sessionId,
        p_seconds: Math.round((Date.now() - startTimeRef.current) / 1000),
        p_bounce: false,
      });
    },
    [programName, landingPageSlug, sessionId]
  );

  /**
   * À appeler après soumission réussie d'un formulaire d'inscription.
   * Ex: onLeadSubmit() ou onLeadSubmit({ value: 0 })
   */
  const onLeadSubmit = useCallback(
    (extra?: Partial<LeadEventParams>) => {
      trackLead({
        programName,
        landingPageSlug,
        utmSource: utmParams.utm_source,
        utmCampaign: utmParams.utm_campaign,
        utmAdset: utmParams.utm_adset,
        ...extra,
      });

      (supabase.from('lp_events') as any).insert({
        session_id: sessionId,
        landing_page_slug: landingPageSlug,
        event_type: 'lead',
        meta_event_fired: true,
      });

      (supabase.from('lp_conversions') as any).insert({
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
    [programName, landingPageSlug, sessionId, utmParams]
  );

  /**
   * À appeler après confirmation de paiement ou inscription finalisée.
   * Ex: onRegistrationComplete({ value: 490, orderId: 'cmd-001' })
   */
  const onRegistrationComplete = useCallback(
    (params: Pick<CompleteRegistrationParams, 'value' | 'orderId'>) => {
      trackCompleteRegistration({
        programName,
        landingPageSlug,
        value: params.value,
        orderId: params.orderId,
      });

      (supabase.from('lp_events') as any).insert({
        session_id: sessionId,
        landing_page_slug: landingPageSlug,
        event_type: 'complete_registration',
        event_value: params.value,
        meta_event_fired: true,
      });

      (supabase.from('lp_conversions') as any).insert({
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
