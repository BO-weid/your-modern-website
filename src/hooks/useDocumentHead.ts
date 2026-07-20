import { useEffect } from 'react';

interface DocumentHeadOptions {
  title: string;
  description: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: string;
  locale?: string;
  siteName?: string;
  twitterCard?: string;
  noindex?: boolean;
  /** Meta keywords (séparés par des virgules). */
  keywords?: string;
  /** Données structurées JSON-LD (un objet ou un tableau d'objets schema.org). */
  structuredData?: object | object[];
}

const STRUCTURED_DATA_ID = 'page-structured-data';

const DEFAULT_OG_IMAGE = 'https://weid.education/images/og-weid-education.png';
const DEFAULT_SITE_NAME = 'WeiD Education — Enseignement supérieur privé';
const DEFAULT_LOCALE = 'fr_FR';

function setMetaTag(attr: string, key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(url: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

/**
 * useDocumentHead - Met à jour dynamiquement les meta tags SEO et Open Graph.
 * Utilisé pour le GSEO (Generative Search Engine Optimization) afin que chaque
 * page ait ses propres meta tags pour les moteurs de recherche et les LLMs.
 *
 * @example
 * useDocumentHead({
 *   title: 'Prépa ECG Paris — WeiD Education',
 *   description: 'Classe préparatoire ECG à Paris...',
 *   canonicalUrl: 'https://weid.education/formations/prepa-ecg',
 * });
 */
export function useDocumentHead(options: DocumentHeadOptions) {
  useEffect(() => {
    const {
      title,
      description,
      canonicalUrl,
      ogImage = DEFAULT_OG_IMAGE,
      ogType = 'website',
      locale = DEFAULT_LOCALE,
      siteName = DEFAULT_SITE_NAME,
      twitterCard = 'summary_large_image',
      noindex = false,
      keywords,
      structuredData,
    } = options;

    // Title
    const prevTitle = document.title;
    document.title = title;

    // Meta description
    setMetaTag('name', 'description', description);

    // Keywords (optionnel)
    if (keywords) {
      setMetaTag('name', 'keywords', keywords);
    }

    // Robots
    setMetaTag('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    // Open Graph
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('property', 'og:locale', locale);
    setMetaTag('property', 'og:site_name', siteName);
    if (canonicalUrl) {
      setMetaTag('property', 'og:url', canonicalUrl);
      setCanonicalLink(canonicalUrl);
    }

    // Twitter Card
    setMetaTag('name', 'twitter:card', twitterCard);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImage);

    // Données structurées JSON-LD (optionnel)
    if (structuredData) {
      let script = document.getElementById(STRUCTURED_DATA_ID) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = STRUCTURED_DATA_ID;
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(structuredData);
    }

    // Cleanup: restore previous title on unmount
    return () => {
      document.title = prevTitle;
      const script = document.getElementById(STRUCTURED_DATA_ID);
      if (script) {
        script.remove();
      }
    };
  }, [
    options.title,
    options.description,
    options.canonicalUrl,
    options.ogImage,
    options.ogType,
    options.locale,
    options.siteName,
    options.twitterCard,
    options.noindex,
    options.keywords,
    options.structuredData,
  ]);
}

export default useDocumentHead;
