import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem('analytics_session_id');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem('analytics_session_id', sessionId);
  }
  return sessionId;
};

const hasCookieConsent = (): boolean => {
  try {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) return false;
    const parsed = JSON.parse(consent);
    return parsed.analytics === true;
  } catch {
    return false;
  }
};

const trackEvent = async (
  eventType: string,
  pagePath: string,
  metadata?: Record<string, unknown>,
  durationSeconds?: number
) => {
  try {
    const sessionId = getSessionId();
    await supabase.from('analytics_events').insert({
      event_type: eventType,
      page_path: pagePath,
      referrer: document.referrer || null,
      user_agent: navigator.userAgent,
      metadata: {
        ...metadata,
        session_id: sessionId,
        ...(durationSeconds !== undefined ? { duration_seconds: durationSeconds } : {}),
      },
      session_id: sessionId,
      duration_seconds: durationSeconds ?? null,
    } as any);
  } catch (e) {
    // Silently fail - don't break UX for analytics
  }
};

const AnalyticsTracker = () => {
  const location = useLocation();
  const pageEntryTime = useRef<number>(Date.now());
  const previousPath = useRef<string | null>(null);

  // Track page views
  useEffect(() => {
    // Skip admin routes
    if (location.pathname.startsWith('/admin')) return;
    if (!hasCookieConsent()) return;

    const currentPath = location.pathname;

    // Record exit for previous page
    if (previousPath.current && previousPath.current !== currentPath) {
      const duration = Math.round((Date.now() - pageEntryTime.current) / 1000);
      trackEvent('page_exit', previousPath.current, {}, duration);
    }

    // Record new page view
    trackEvent('page_view', currentPath, {
      search: location.search,
      hash: location.hash,
    });

    previousPath.current = currentPath;
    pageEntryTime.current = Date.now();
  }, [location.pathname]);

  // Track page exit on unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (!hasCookieConsent()) return;
      const currentPath = previousPath.current || location.pathname;
      if (currentPath.startsWith('/admin')) return;

      const duration = Math.round((Date.now() - pageEntryTime.current) / 1000);
      const sessionId = getSessionId();

      // Use sendBeacon for reliability on page unload
      const payload = JSON.stringify({
        event_type: 'page_exit',
        page_path: currentPath,
        user_agent: navigator.userAgent,
        metadata: { session_id: sessionId, duration_seconds: duration },
        session_id: sessionId,
        duration_seconds: duration,
      });

      navigator.sendBeacon(
        `https://wvzpjqdhsriwyhzizind.supabase.co/rest/v1/analytics_events`,
        new Blob([payload], { type: 'application/json' })
      );
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [location.pathname]);

  // Track clicks on important elements
  useEffect(() => {
    if (!hasCookieConsent()) return;

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (location.pathname.startsWith('/admin')) return;

      // Find closest trackable element
      const trackable = target.closest('button, a[href], [data-track]') as HTMLElement | null;
      if (!trackable) return;

      // Skip internal navigation links handled by router (they generate page_view)
      // Only track CTAs, external links, and buttons
      const isButton = trackable.tagName === 'BUTTON';
      const isLink = trackable.tagName === 'A';
      const isDataTrack = trackable.hasAttribute('data-track');

      if (!isButton && !isLink && !isDataTrack) return;

      const text = (trackable.textContent || '').trim().substring(0, 100);
      const href = trackable.getAttribute('href') || '';
      const trackLabel = trackable.getAttribute('data-track') || '';

      // Skip empty or very short text (probably just icons)
      if (!text && !trackLabel) return;

      trackEvent('click', location.pathname, {
        element_type: trackable.tagName.toLowerCase(),
        text,
        href,
        track_label: trackLabel,
      });
    };

    document.addEventListener('click', handleClick, { capture: true });
    return () => document.removeEventListener('click', handleClick, { capture: true });
  }, [location.pathname]);

  return null;
};

export default AnalyticsTracker;
