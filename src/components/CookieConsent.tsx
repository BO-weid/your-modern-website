import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X, Settings, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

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
    essential: true, // Always true, cannot be disabled
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    // Check if user has already made a choice
    const savedConsent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!savedConsent) {
      // Show banner after a small delay for better UX
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    } else {
      // Load saved preferences and apply them
      const parsed = JSON.parse(savedConsent);
      applyConsent(parsed);
    }
  }, []);

  const applyConsent = (consent: CookiePreferences) => {
    // This function will initialize tracking scripts based on consent
    if (consent.analytics && typeof window !== 'undefined') {
      // Google Analytics - will be activated when GA ID is configured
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
    
    if (consent.marketing && typeof window !== 'undefined') {
      // Meta Pixel - will be activated when Pixel ID is configured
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
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-0 left-0 right-0 z-[100] p-4 md:p-6"
        >
          <div className="max-w-4xl mx-auto bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            {/* Main banner */}
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Cookie className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    Nous respectons votre vie privée
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Nous utilisons des cookies pour améliorer votre expérience de navigation, 
                    analyser le trafic du site et personnaliser le contenu. En cliquant sur "Tout accepter", 
                    vous consentez à notre utilisation des cookies.{' '}
                    <Link to="/cookies" className="text-primary hover:underline">
                      En savoir plus
                    </Link>
                  </p>
                  
                  <div className="flex flex-wrap gap-3">
                    <Button
                      onClick={acceptAll}
                      className="bg-primary hover:bg-primary/90"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Tout accepter
                    </Button>
                    <Button
                      variant="outline"
                      onClick={rejectAll}
                    >
                      Refuser
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setShowDetails(!showDetails)}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Personnaliser
                    </Button>
                  </div>
                </div>
                <button
                  onClick={rejectAll}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Fermer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Detailed preferences */}
            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t border-border overflow-hidden"
                >
                  <div className="p-6 space-y-4 bg-secondary/30">
                    {/* Essential cookies */}
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-foreground">Cookies essentiels</h4>
                        <p className="text-sm text-muted-foreground">
                          Nécessaires au fonctionnement du site. Ne peuvent pas être désactivés.
                        </p>
                      </div>
                      <div className="w-12 h-6 bg-primary/20 rounded-full flex items-center justify-end px-1">
                        <div className="w-4 h-4 bg-primary rounded-full" />
                      </div>
                    </div>

                    {/* Analytics cookies */}
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-foreground">Cookies analytiques</h4>
                        <p className="text-sm text-muted-foreground">
                          Nous aident à comprendre comment vous utilisez le site (Google Analytics).
                        </p>
                      </div>
                      <button
                        onClick={() => setPreferences(p => ({ ...p, analytics: !p.analytics }))}
                        className={`w-12 h-6 rounded-full flex items-center px-1 transition-colors ${
                          preferences.analytics ? 'bg-primary justify-end' : 'bg-muted justify-start'
                        }`}
                      >
                        <div className="w-4 h-4 bg-white rounded-full shadow" />
                      </button>
                    </div>

                    {/* Marketing cookies */}
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-foreground">Cookies marketing</h4>
                        <p className="text-sm text-muted-foreground">
                          Utilisés pour vous proposer des publicités pertinentes (Meta Pixel).
                        </p>
                      </div>
                      <button
                        onClick={() => setPreferences(p => ({ ...p, marketing: !p.marketing }))}
                        className={`w-12 h-6 rounded-full flex items-center px-1 transition-colors ${
                          preferences.marketing ? 'bg-primary justify-end' : 'bg-muted justify-start'
                        }`}
                      >
                        <div className="w-4 h-4 bg-white rounded-full shadow" />
                      </button>
                    </div>

                    <div className="pt-4 flex justify-end">
                      <Button onClick={saveCustom}>
                        Enregistrer mes préférences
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
    dataLayer: unknown[];
    fbq: (...args: unknown[]) => void;
  }
}

export default CookieConsent;
