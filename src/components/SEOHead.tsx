import { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  keywords?: string;
  structuredData?: object;
}

export const SEOHead = ({ 
  title, 
  description, 
  canonical,
  ogImage = 'https://weid.education/og-image.jpg',
  keywords,
  structuredData
}: SEOHeadProps) => {
  useEffect(() => {
    // Update document title
    document.title = title;

    // Update or create meta tags
    const updateMeta = (name: string, content: string, property?: boolean) => {
      const attr = property ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, name);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    // Basic meta tags
    updateMeta('description', description);
    if (keywords) {
      updateMeta('keywords', keywords);
    }

    // Open Graph tags
    updateMeta('og:title', title, true);
    updateMeta('og:description', description, true);
    updateMeta('og:type', 'website', true);
    updateMeta('og:image', ogImage, true);
    if (canonical) {
      updateMeta('og:url', canonical, true);
    }

    // Twitter tags
    updateMeta('twitter:card', 'summary_large_image');
    updateMeta('twitter:title', title);
    updateMeta('twitter:description', description);
    updateMeta('twitter:image', ogImage);

    // Canonical link
    if (canonical) {
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = canonical;
    }

    // Structured data (JSON-LD)
    if (structuredData) {
      const scriptId = 'structured-data-script';
      let script = document.getElementById(scriptId) as HTMLScriptElement;
      if (!script) {
        script = document.createElement('script');
        script.id = scriptId;
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(structuredData);
    }

    // Cleanup function to restore defaults on unmount
    return () => {
      document.title = 'WeiD Education, prépa privée | Classes Préparatoires d\'Excellence';
      
      // Restore default meta description
      const metaDesc = document.querySelector('meta[name="description"]') as HTMLMetaElement;
      if (metaDesc) {
        metaDesc.content = 'WeiD - Établissement d\'enseignement supérieur privé. Prépa ECG, MPSI et Bachelor pour artistes et sportifs. 95% d\'admis au Top 8 des écoles de commerce.';
      }

      // Remove structured data
      const script = document.getElementById('structured-data-script');
      if (script) {
        script.remove();
      }
    };
  }, [title, description, canonical, ogImage, keywords, structuredData]);

  return null;
};

// Pre-configured SEO for WeiD School Talents pages
export const schoolTalentsSEO = {
  presentation: {
    title: 'WeiD School Talents (établissement privé) | Bachelor Management pour Sportifs et Artistes de Haut Niveau',
    description: 'Le Bachelor en Management spécialement conçu pour les sportifs et artistes de haut niveau. Formation hybride reconnue RNCP 6. Candidatures ouvertes pour 2026.',
    keywords: 'WeiD School Talents, bachelor management, sportifs haut niveau, artistes haut niveau, formation hybride, RNCP 6, double projet sportif',
  },
  philosophie: {
    title: 'Notre Philosophie | WeiD School Talents (établissement privé) - Excellence Sans Concession',
    description: 'Découvrez la philosophie unique de WeiD School Talents : ne rien sacrifier entre performance sportive/artistique et excellence académique.',
    keywords: 'philosophie WeiD School Talents, double projet, excellence académique, sport études, art études',
  },
  cursus: {
    title: 'Le Cursus en 4 ans | WeiD School Talents (établissement privé) - Bachelor Management',
    description: 'Programme complet du Bachelor WeiD School Talents : 3 piliers fondamentaux (Management, Humanités, Valorisation des Talents) sur 4 années.',
    keywords: 'cursus WeiD School Talents, programme bachelor, management, humanités, valorisation talents',
  },
  equipe: {
    title: 'Notre Équipe Pédagogique | WeiD School Talents (établissement privé)',
    description: 'Rencontrez l\'équipe de direction et les professeurs de WeiD School Talents. Des experts dédiés à la réussite des sportifs et artistes de haut niveau.',
    keywords: 'équipe pédagogique WeiD School Talents, professeurs, direction, François Libert, David Colle',
  },
  temoignages: {
    title: 'Témoignages Étudiants | WeiD School Talents (établissement privé)',
    description: 'Découvrez les témoignages de nos étudiants sportifs et artistes : kayakistes, cavaliers, volleyeurs, boxeuses partagent leur expérience WeiD School Talents.',
    keywords: 'témoignages WeiD School Talents, avis étudiants, sportifs haut niveau, artistes',
  },
  admission: {
    title: 'Admission et Tarifs | WeiD School Talents (établissement privé) - Bachelor Management',
    description: 'Processus d\'admission WeiD School Talents : recrutement hors Parcoursup, frais de scolarité, bourses disponibles. Candidatez dès maintenant.',
    keywords: 'admission WeiD School Talents, candidature, tarifs, bourses, recrutement hors parcoursup',
  },
};

// Structured data for WeiD School Talents
export const schoolTalentsStructuredData = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "name": "WeiD School Talents — Établissement d'enseignement supérieur privé",
  "alternateName": "WeiD Talents",
  "legalName": "WEID SAS",
  "description": "Bachelor en Management pour sportifs et artistes de haut niveau. Établissement d'enseignement supérieur privé.",
  "url": "https://weid.education/formations/weid-school-talents",
  "logo": "https://weid.education/og-image.jpg",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "67 avenue Raymond Poincaré",
    "addressLocality": "Paris",
    "postalCode": "75016",
    "addressCountry": "FR"
  },
  "offers": {
    "@type": "Offer",
    "category": "Bachelor en Management",
    "eligibleRegion": "FR",
    "availableAtOrFrom": {
      "@type": "Place",
      "name": "Campus WeiD Paris 16ème"
    }
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Formations WeiD School Talents",
    "itemListElement": [
      {
        "@type": "Course",
        "name": "Bachelor en Management - WeiD School Talents",
        "description": "Formation hybride de 4 ans pour sportifs et artistes de haut niveau",
        "provider": {
          "@type": "Organization",
          "name": "WeiD School Talents"
        }
      }
    ]
  }
};
