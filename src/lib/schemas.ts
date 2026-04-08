/**
 * Schema.org JSON-LD generators for WeiD Education
 * Used for SEO and GSEO (Generative Search Engine Optimization)
 */

const SITE_URL = 'https://weid.education';
const LOGO_URL = `${SITE_URL}/images/logo-weid.png`;

// ============================================================
// Organization Schema - Homepage + About
// ============================================================
export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "name": "WeiD Education",
  "alternateName": "WeiD",
  "url": SITE_URL,
  "logo": LOGO_URL,
  "description": "WeiD Education est un groupe d'enseignement supérieur français spécialisé dans les classes préparatoires aux grandes écoles (CPGE). Prépa ECG, Prépa MPSI et programme School Talents pour sportifs et artistes de haut niveau.",
  "foundingDate": "2020",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Paris",
    "addressCountry": "FR"
  },
  "areaServed": {
    "@type": "Country",
    "name": "France"
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Formations WeiD Education",
    "itemListElement": [
      {
        "@type": "OfferCatalog",
        "name": "Prépa ECG",
        "description": "Classe préparatoire Économique et Commerciale Générale pour intégrer les grandes écoles de commerce"
      },
      {
        "@type": "OfferCatalog",
        "name": "Prépa MPSI",
        "description": "Classe préparatoire Mathématiques, Physique et Sciences de l'Ingénieur"
      },
      {
        "@type": "OfferCatalog",
        "name": "School Talents",
        "description": "Programme d'études supérieures aménagé pour sportifs de haut niveau et artistes"
      }
    ]
  },
  "sameAs": [
    "https://www.linkedin.com/company/weid-education",
    "https://www.instagram.com/weid.education"
  ]
};

// ============================================================
// WebSite Schema - Homepage only
// ============================================================
export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "WeiD Education",
  "url": SITE_URL,
  "description": "WeiD Education : classes préparatoires aux grandes écoles (Prépa ECG, Prépa MPSI, School Talents) à Paris.",
  "publisher": {
    "@type": "EducationalOrganization",
    "name": "WeiD Education"
  },
  "inLanguage": "fr"
};

// ============================================================
// Article Schema - Dynamic, for each blog post
// ============================================================
interface BlogPostData {
  title: string;
  meta_title?: string;
  meta_description?: string;
  excerpt?: string;
  featured_image?: string;
  published_at?: string;
  updated_at?: string;
  slug: string;
  tags?: string[];
}

export function generateArticleSchema(post: BlogPostData) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": post.meta_title || post.title,
    "description": post.meta_description || post.excerpt || '',
    "image": post.featured_image || '',
    "datePublished": post.published_at || '',
    "dateModified": post.updated_at || post.published_at || '',
    "author": {
      "@type": "Organization",
      "name": "WeiD Education",
      "url": SITE_URL
    },
    "publisher": {
      "@type": "Organization",
      "name": "WeiD Education",
      "logo": {
        "@type": "ImageObject",
        "url": LOGO_URL
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${post.slug}`
    },
    "inLanguage": "fr",
    "isAccessibleForFree": true,
    "keywords": (post.tags || []).join(", ")
  };
}

// ============================================================
// FAQPage Schema - For articles containing FAQ sections
// ============================================================
interface FAQItem {
  question: string;
  answer: string;
}

export function generateFAQSchema(faqItems: FAQItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqItems.map((item) => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.answer
      }
    }))
  };
}

// ============================================================
// BreadcrumbList Schema - All pages
// ============================================================
interface BreadcrumbItem {
  name: string;
  url: string;
}

export function generateBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url
    }))
  };
}

// ============================================================
// Helper: Extract FAQ from markdown content
// ============================================================
export function extractFAQFromContent(content: string): FAQItem[] {
  const faqItems: FAQItem[] = [];
  // Match ## FAQ or ## Questions section
  const faqSectionMatch = content.match(/##\s*(?:FAQ|Questions\s*fr[eé]quentes|Foire\s*aux\s*questions)[\s\S]*$/i);
  if (!faqSectionMatch) return faqItems;

  const faqSection = faqSectionMatch[0];
  // Match ### Question patterns followed by answer text
  const questionBlocks = faqSection.split(/###\s+/).slice(1);

  for (const block of questionBlocks) {
    const lines = block.trim().split('\n');
    const question = lines[0]?.replace(/\?$/, '').trim() + '?';
    const answer = lines.slice(1).join(' ').replace(/\n/g, ' ').trim();
    if (question && answer) {
      faqItems.push({ question, answer });
    }
  }

  return faqItems;
}
