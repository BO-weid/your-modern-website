import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Link } from 'react-router-dom';
import { initPostHog, disablePostHog } from '@/lib/posthog';
import { initGoogleAdsTag } from '@/lib/googleAds';

type CookiePreferences = {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
};

const COOKIE_CONSENT_KEY = 'weid_cookie_consent';

export const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const savedConsent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!savedConsent) {
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    } else {
      const parsed = JSON.parse(savedConsent);
      applyConsent(parsed);
    }
  }, []);

  const applyConsent = (consent: CookiePreferences) => {
    if (consent.analytics && typeof window !== 'undefined') {
      const gaId = import.meta.env.VITE_GOOGLE_ANALYTICS_ID;
      if (gaId && !document.getElementById('ga-script')) {
        const script = document.createElement('script');
        script.id = 'ga-script';
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
        document.head.appendChild(script);
        
        window.dataLayer = window.dataLayer || [];
        function gtag(...args: unknown[]) {
          window.dataLayer.push(args);
        }
        gtag('js', new Date());
        gtag('config', gaId);
      }
    }

    // Analyse de navigation (session replay) — PostHog, hébergement EU.
    // Initialisé uniquement avec le consentement analytique ; coupé sinon.
    if (consent.analytics) {
      initPostHog();
    } else {
      disablePostHog();
    }

    if (consent.marketing && typeof window !== 'undefined') {
      // Balise Google Ads (mesure des conversions des campagnes Search)
      initGoogleAdsTag();

      const pixelId = import.meta.env.VITE_META_PIXEL_ID;
      if (pixelId && !document.getElementById('fb-pixel-script')) {
        const script = document.createElement('script');
        script.id = 'fb-pixel-script';
        script.innerHTML = `
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${pixelId}');
          fbq('track', 'PageView');
        `;
        document.head.appendChild(script);
      }
    }
  };

  const saveConsent = (consent: CookiePreferences) => {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consent));
    applyConsent(consent);
    setIsVisible(false);
  };

  const acceptAll = () => {
    const allAccepted = { essential: true, analytics: true, marketing: true };
    setPreferences(allAccepted);
    saveConsent(allAccepted);
  };

  const rejectAll = () => {
    const onlyEssential = { essential: true, analytics: false, marketing: false };
    setPreferences(onlyEssential);
    saveConsent(onlyEssential);
  };

  const saveCustom = () => {
    saveConsent(preferences);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -100, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-4 left-4 z-[100] max-w-sm"
        >
          <div className="bg-card/95 backdrop-blur-md border border-border rounded-xl shadow-xl overflow-hidden">
            <AnimatePresence mode="wait">
              {!showDetails ? (
                /* Mode Compact */
                <motion.div
                  key="compact"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Cookie className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground font-medium">
                        Ce site utilise des cookies
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Pour améliorer votre expérience.{' '}
                        <Link to="/cookies" className="text-primary hover:underline">
                          En savoir plus
                        </Link>
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-3">
                    <Button
                      onClick={acceptAll}
                      size="sm"
                      className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      <Check className="w-4 h-4 mr-1.5" />
                      Accepter
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowDetails(true)}
                      className="text-muted-foreground hover:text-foreground text-xs px-2"
                    >
                      Paramétrer
                    </Button>
                  </div>
                </motion.div>
              ) : (
                /* Mode Détaillé */
                <motion.div
                  key="detailed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-4"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Cookie className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        Paramètres des cookies
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Personnalisez vos préférences
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    {/* Essential cookies */}
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <div>
                        <p className="text-sm font-medium text-foreground">Essentiels</p>
                        <p className="text-xs text-muted-foreground">Toujours actifs</p>
                      </div>
                      <Switch checked disabled className="data-[state=checked]:bg-primary/50" />
                    </div>

                    {/* Analytics cookies */}
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <div>
                        <p className="text-sm font-medium text-foreground">Analytiques</p>
                        <p className="text-xs text-muted-foreground">Google Analytics · Analyse de navigation</p>
                      </div>
                      <Switch
                        checked={preferences.analytics}
                        onCheckedChange={(checked) => 
                          setPreferences(p => ({ ...p, analytics: checked }))
                        }
                      />
                    </div>

                    {/* Marketing cookies */}
                    <div className="flex items-center justify-between py-2">
                      <div>
                        <p className="text-sm font-medium text-foreground">Marketing</p>
                        <p className="text-xs text-muted-foreground">Meta Pixel</p>
                      </div>
                      <Switch
                        checked={preferences.marketing}
                        onCheckedChange={(checked) => 
                          setPreferences(p => ({ ...p, marketing: checked }))
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button
                      onClick={acceptAll}
                      size="sm"
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      Tout accepter
                    </Button>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={rejectAll}
                        className="flex-1 text-xs"
                      >
                        Tout refuser
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={saveCustom}
                        className="flex-1 text-xs"
                      >
                        Enregistrer
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Extend Window interface for gtag
declare global {
  interface Window {
    dataLayer?: unknown[];
    fbq: (...args: unknown[]) => void;
  }
}

export default CookieConsent;
