import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { posthog, isPostHogReady, isExcludedPath } from '@/lib/posthog';

/**
 * Suit la navigation SPA pour PostHog :
 *  - capture un $pageview à chaque changement de route,
 *  - coupe l'enregistrement de session sur les routes exclues (/admin)
 *    et le réactive sur les pages publiques.
 *
 * N'a aucun effet tant que le visiteur n'a pas consenti aux cookies
 * analytiques (PostHog n'est alors pas initialisé).
 */
export const PostHogTracker = () => {
  const location = useLocation();

  useEffect(() => {
    if (!isPostHogReady()) return;

    if (isExcludedPath(location.pathname)) {
      posthog.stopSessionRecording();
      return;
    }

    posthog.startSessionRecording();
    posthog.capture('$pageview');
  }, [location.pathname, location.search]);

  return null;
};

export default PostHogTracker;
