/**
 * Schema.org JSON-LD generators for WeiD Education
 * Used for SEO and GSEO (Generative Search Engine Optimization)
 */

const SITE_URL = 'https://weid.education';
const LOGO_URL = `${SITE_URL}/images/logo-weid.png`;

// ==============================================================
// Organization Schema - Homepage + About
// ==============================================================
export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "name": "WeiD Education — Établissement d'enseignement supérieur privé",
  "alternateName": "WeiD",
  "legalName": "WEID SAS",
  "url": SITE_URL,
  "logo": LOGO_URL,
  "description": "WeiD Education est un groupe d'enseignement supérieur privé français spécialisé dans les classes préparatoires aux grandes écoles (CPGE) avec les plus petits effectifs de Paris : 28 étudiants maximum par classe. Prépa ECG, Prépa MPSI et programme School Talents pour sportifs de haut niveau.",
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
        "name": "Classes Préparatoires",
        "itemListElement": [
          { "@type": "Course", "name": "Prépa ECG", "url": `${SITE_URL}/formations/prepa-ecg` },
          { "@type": "Course", "name": "Prépa MPSI", "url": `${SITE_URL}/formations/prepa-mpsi` }
        ]
      },
      {
        "@type": "OfferCatalog",
        "name": "Programmes Spécialisés",
        "itemListElement": [
          { "@type": "Course", "name": "School Talents", "url": `${SITE_URL}/formations/school-talents` }
        ]
      }
    ]
  },
  "sameAs": [
    "https://www.instagram.com/weid_education/",
    "https://www.linkedin.com/company/weid-education/",
    "https://www.facebook.com/weideducation"
  ]
};

// ==============================================================
// WebSite Schema - Search + Homepage
// ==============================================================
export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "WeiD Education — Enseignement supérieur privé",
  "url": SITE_URL,
  "description": "Classes préparatoires privées aux grandes écoles : Prépa ECG, Prépa MPSI, School Talents. Paris, France.",
  "publisher": {
    "@type": "EducationalOrganization",
    "name": "WeiD Education — Établissement d'enseignement supérieur privé",
    "legalName": "WEID SAS",
    "url": SITE_URL
  }
};

// ==============================================================
// Article Schema - Blog Posts
// ==============================================================
export const generateArticleSchema = (post: {
  title: string;
  slug: string;
  excerpt?: string;
  image_url?: string;
  published_date?: string;
  updated_at?: string;
  category?: string;
  author?: string;
}) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": post.title,
  "url": `${SITE_URL}/blog/${post.slug}`,
  "image": post.image_url || LOGO_URL,
  "datePublished": post.published_date || new Date().toISOString(),
  "dateModified": post.updated_at || post.published_date || new Date().toISOString(),
  "author": {
    "@type": "Organization",
    "name": post.author || "WeiD Education",
    "url": SITE_URL
  },
  "publisher": {
    "@type": "Organization",
    "name": "WeiD Education",
    "logo": { "@type": "ImageObject", "url": LOGO_URL }
  },
  "description": post.excerpt || post.title,
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": `${SITE_URL}/blog/${post.slug}`
  },
  ...(post.category && { "articleSection": post.category })
});

// ==============================================================
// FAQ Schema - Blog Posts with FAQ + FAQ Page
// ==============================================================
export const generateFAQSchema = (faqItems: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": faqItems.map(item => ({
    "@type": "Question",
    "name": item.question,
    "acceptedAnswer": {
      "@type": "Answer",
      "text": item.answer
    }
  }))
});

// Static FAQ schema for the FAQ.tsx page
export const generateStaticFAQSchema = (faqItems: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "name": "FAQ - WeiD Education",
  "description": "Questions fréquentes sur les classes préparatoires, les formations WeiD Education, et l'accompagnement des étudiants en prépa.",
  "url": `${SITE_URL}/faq`,
  "mainEntity": faqItems.map(item => ({
    "@type": "Question",
    "name": item.question,
    "acceptedAnswer": {
      "@type": "Answer",
      "text": item.answer
    }
  }))
});

// ==============================================================
// Course Schema - Formation Pages
// ==============================================================
export interface CourseSchemaInput {
  name: string;
  description: string;
  url: string;
  provider?: string;
  duration?: string;
  educationalLevel?: string;
  teaches?: string[];
  image?: string;
}

export const generateCourseSchema = (course: CourseSchemaInput) => ({
  "@context": "https://schema.org",
  "@type": "Course",
  "name": course.name,
  "description": course.description,
  "url": course.url,
  "provider": {
    "@type": "EducationalOrganization",
    "name": course.provider || "WeiD Education",
    "url": SITE_URL,
    "logo": LOGO_URL
  },
  "inLanguage": "fr",
  "isAccessibleForFree": false,
  ...(course.duration && { "timeRequired": course.duration }),
  ...(course.educationalLevel && { "educationalLevel": course.educationalLevel,
    "maximumAttendeeCapacity": 28,
    "offers": {
      "@type": "Offer",
      "category": "Classes de 28 étudiants maximum - les plus petits effectifs de Paris"
    } }),
  ...(course.teaches && course.teaches.length > 0 && {
    "teaches": course.teaches.map(t => ({ "@type": "DefinedTerm", "name": t }))
  }),
  ...(course.image && { "image": course.image }),
  "hasCourseInstance": {
    "@type": "CourseInstance",
    "courseMode": "onsite",
    "courseWorkload": "PT35H",
    "instructor": {
      "@type": "Organization",
      "name": "WeiD Education"
    },
    "location": {
      "@type": "Place",
      "name": "WeiD Education - Paris",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Paris",
        "addressCountry": "FR"
      }
    }
  }
});

// Predefined course schemas for main formations
export const prepaECGCourse: CourseSchemaInput = {
  name: "Prépa ECG - Classe Préparatoire Économique et Commerciale Générale",
  description: "Prépa ECG à Paris chez WeiD Education en classes de 28 étudiants maximum. Formation d'excellence en 2 ans préparant aux concours des grandes écoles de commerce (HEC, ESSEC, ESCP). Les plus petits effectifs de Paris, accompagnement personnalisé.",
  url: `${SITE_URL}/formations/prepa-ecg`,
  duration: "P2Y",
  educationalLevel: "Bac+2",
  teaches: ["Mathématiques appliquées", "Économie", "Géopolitique", "Culture générale", "Langues vivantes", "Contraction de texte"]
};

export const prepaMPSICourse: CourseSchemaInput = {
  name: "Prépa MPSI - Mathématiques, Physique et Sciences de l'Ingénieur",
  description: "Prépa MPSI à Paris chez WeiD Education en classes de 28 étudiants maximum. Formation scientifique d'excellence préparant aux concours des grandes écoles d'ingénieurs (Polytechnique, ENS, CentraleSupélec, Mines). Les plus petits effectifs de Paris.",
  url: `${SITE_URL}/formations/prepa-mpsi`,
  duration: "P2Y",
  educationalLevel: "Bac+2",
  teaches: ["Mathématiques", "Physique", "Sciences de l'ingénieur", "Informatique", "Chimie", "Français-Philosophie"]
};

export const schoolTalentsCourse: CourseSchemaInput = {
  name: "School Talents - Programme pour Sportifs de Haut Niveau",
  description: "Programme School Talents de WeiD Education en classes de 28 étudiants maximum : formation académique d'excellence adaptée aux sportifs de haut niveau. Emplois du temps flexibles, les plus petits effectifs de Paris et accompagnement vers les grandes écoles.",
  url: `${SITE_URL}/formations/school-talents`,
  educationalLevel: "Bac+2",
  teaches: ["Programme adapté sport-études", "Préparation concours grandes écoles", "Accompagnement personnalisé"]
};

// ==============================================================
// Breadcrumb Schema - All Pages
// ==============================================================
export const generateBreadcrumbSchema = (items: { name: string; url: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": items.map((item, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "name": item.name,
    "item": item.url
  }))
});

// ==============================================================
// Utility: Extract FAQ from blog post content
// ==============================================================
export const extractFAQFromContent = (content: string): { question: string; answer: string }[] => {
  const faqItems: { question: string; answer: string }[] = [];

  // Pattern: look for FAQ section then extract Q&A pairs
  const faqSectionMatch = content.match(/(?:##?\s*(?:FAQ|Questions? [Ff]réquentes?|Foire aux questions?))[\s\S]*$/i);
  if (!faqSectionMatch) return faqItems;

  const faqSection = faqSectionMatch[0];

  // Extract Q&A from ### headings followed by content
  const qaPattern = /###\s*(.+?)\n([\s\S]*?)(?=###|$)/g;
  let match;

  while ((match = qaPattern.exec(faqSection)) !== null) {
    const question = match[1].trim();
    const answer = match[2].trim().replace(/\n+/g, ' ').substring(0, 500);
    if (question && answer) {
      faqItems.push({ question, answer });
    }
  }

  // Fallback: try **bold** questions pattern
  if (faqItems.length === 0) {
    const boldPattern = /\*\*(.+?)\*\*\s*\n([\s\S]*?)(?=\*\*|$)/g;
    while ((match = boldPattern.exec(faqSection)) !== null) {
      const question = match[1].trim();
      const answer = match[2].trim().replace(/\n+/g, ' ').substring(0, 500);
      if (question && answer) {
        faqItems.push({ question, answer });
      }
    }
  }

  return faqItems;
};
