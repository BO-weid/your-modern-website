import { useEffect } from 'react';

interface LandingPixelTrackerProps {
  metaPixelId?: string | null;
  googleAdsId?: string | null;
  customScripts?: string | null;
}

const LandingPixelTracker = ({ metaPixelId, googleAdsId, customScripts }: LandingPixelTrackerProps) => {
  useEffect(() => {
    const injectedElements: HTMLElement[] = [];

    // Inject Meta Pixel specific to this landing page
    if (metaPixelId) {
      const script = document.createElement('script');
      script.innerHTML = `
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${metaPixelId}');
        fbq('track', 'PageView');
      `;
      document.head.appendChild(script);
      injectedElements.push(script);

      // Add noscript pixel
      const noscript = document.createElement('noscript');
      const img = document.createElement('img');
      img.height = 1;
      img.width = 1;
      img.style.display = 'none';
      img.src = `https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`;
      noscript.appendChild(img);
      document.head.appendChild(noscript);
      injectedElements.push(noscript);
    }

    // Inject Google Ads / gtag
    if (googleAdsId) {
      const gtagScript = document.createElement('script');
      gtagScript.async = true;
      gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${googleAdsId}`;
      document.head.appendChild(gtagScript);
      injectedElements.push(gtagScript);

      const gtagInit = document.createElement('script');
      gtagInit.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${googleAdsId}');
      `;
      document.head.appendChild(gtagInit);
      injectedElements.push(gtagInit);
    }

    // Inject custom scripts (TikTok, LinkedIn, etc.)
    if (customScripts) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = customScripts;
      const scripts = wrapper.querySelectorAll('script');
      scripts.forEach((originalScript) => {
        const newScript = document.createElement('script');
        if (originalScript.src) {
          newScript.src = originalScript.src;
          newScript.async = true;
        } else {
          newScript.innerHTML = originalScript.innerHTML;
        }
        document.head.appendChild(newScript);
        injectedElements.push(newScript);
      });
    }

    // Cleanup on unmount
    return () => {
      injectedElements.forEach((el) => {
        if (el.parentNode) {
          el.parentNode.removeChild(el);
        }
      });
    };
  }, [metaPixelId, googleAdsId, customScripts]);

  return null;
};

export default LandingPixelTracker;
