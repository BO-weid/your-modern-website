/**
 * Configuration SEO centralisée pour les pages de stage / formations complémentaires.
 * Fournit titre, description, mots-clés, URL canonique et données structurées
 * (schema.org Course / EducationEvent) pour chaque stage.
 *
 * La variante phonétique « Wade » (prononciation de WeiD) est incluse dans les
 * mots-clés et alternateName pour capter les recherches de marque mal orthographiées.
 */

const BASE_URL = 'https://weid.education';
const STAGES_BASE = `${BASE_URL}/formations/prepa-ecg/stages`;

const PROVIDER = {
  '@type': 'EducationalOrganization',
  name: "WeiD Education — Établissement d'enseignement supérieur privé",
  alternateName: ['WeiD Prépa', 'Wade'],
  legalName: 'WEID SAS',
  url: BASE_URL,
};

export interface StageSeo {
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  structuredData: object;
}

/** Mots-clés communs à toutes les pages de stage (inclut la variante « Wade »). */
const COMMON_KEYWORDS =
  'WeiD, Wade, WeiD Education, WeiD Prépa, stage prépa, prépa ECG, mathématiques, pré-rentrée';

/** SEO par slug de stage. */
export const STAGE_SEO: Record<string, StageSeo> = {
  'summer-camp': {
    title: 'Summer Camp Maths & Sport WeiD (Wade), prépa privée — Stage de pré-rentrée prépa à Blois',
    description:
      "Le Summer Camp WeiD : stage intensif de mathématiques et de sport à Blois pour préparer son entrée en classe préparatoire. Cours de maths le matin, tennis ou aventure l'après-midi, hébergement sur place. Du 22 au 29 août 2026.",
    keywords:
      'summer camp WeiD, summer camp Wade, stage maths sport, stage prépa Blois, pré-rentrée prépa, stage été prépa ECG, ' +
      COMMON_KEYWORDS,
    canonicalUrl: `${STAGES_BASE}/summer-camp`,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'EducationEvent',
      name: 'Summer Camp Maths & Sport WeiD',
      description:
        "Stage intensif de mathématiques et de sport pour préparer l'entrée en classe préparatoire, à Blois.",
      startDate: '2026-08-22',
      endDate: '2026-08-29',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      location: {
        '@type': 'Place',
        name: 'Blois',
        address: { '@type': 'PostalAddress', addressLocality: 'Blois', addressCountry: 'FR' },
      },
      image: `${BASE_URL}/images/og-weid-education.png`,
      organizer: PROVIDER,
      offers: {
        '@type': 'Offer',
        price: '1590',
        priceCurrency: 'EUR',
        url: `${STAGES_BASE}/summer-camp`,
        availability: 'https://schema.org/InStock',
      },
    },
  },

  'pre-rentree': {
    title: 'Stage de Pré-rentrée Maths WeiD (Wade), prépa privée — De la terminale à la prépa',
    description:
      "Stage de pré-rentrée en mathématiques (distanciel) pour passer de la terminale à la classe préparatoire. 7 séances du 10 au 20 août 2026, encadrées par les professeurs de WeiD Prépa. Maths appliquées et approfondies.",
    keywords:
      'stage pré-rentrée maths, stage pré-rentrée prépa, maths terminale prépa, stage distanciel maths prépa ECG, ' +
      COMMON_KEYWORDS,
    canonicalUrl: `${STAGES_BASE}/pre-rentree`,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'Stage de Pré-rentrée en Mathématiques WeiD',
      description:
        "Stage de pré-rentrée en mathématiques pour préparer l'entrée en classe préparatoire (de la terminale à la prépa).",
      url: `${STAGES_BASE}/pre-rentree`,
      provider: PROVIDER,
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'online',
        startDate: '2026-08-10',
        endDate: '2026-08-20',
      },
      offers: {
        '@type': 'Offer',
        price: '590',
        priceCurrency: 'EUR',
        url: `${STAGES_BASE}/pre-rentree`,
      },
    },
  },

  'maths-appliquees-2a': {
    title: 'Stage Maths Appliquées 2e année WeiD (Wade), prépa privée — Pré-rentrée prépa ECG',
    description:
      "Stage de pré-rentrée en mathématiques appliquées pour les étudiants passant en 2e année de prépa ECG. 15 heures en présentiel à Paris, du 25 au 29 août 2026, en effectifs réduits.",
    keywords:
      'stage maths appliquées prépa, pré-rentrée 2e année ECG, stage maths prépa Paris, ' + COMMON_KEYWORDS,
    canonicalUrl: `${STAGES_BASE}/maths-appliquees-2a`,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'Stage Maths Appliquées 2e année WeiD',
      description:
        'Stage de pré-rentrée en mathématiques appliquées pour les étudiants passant en deuxième année de classe préparatoire ECG.',
      url: `${STAGES_BASE}/maths-appliquees-2a`,
      provider: PROVIDER,
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'onsite',
        startDate: '2026-08-25',
        endDate: '2026-08-29',
      },
      offers: {
        '@type': 'Offer',
        price: '650',
        priceCurrency: 'EUR',
        url: `${STAGES_BASE}/maths-appliquees-2a`,
      },
    },
  },

  'weid-ascension': {
    title: 'WeiD Ascension (Wade), prépa privée — Accompagnement annuel en maths pour la prépa ECG',
    description:
      "WeiD Ascension : accompagnement hebdomadaire en mathématiques, en petits groupes, pour les étudiants de 2e année et khûbes de prépa ECG qui visent l'excellence. Présentiel ou distanciel.",
    keywords:
      'accompagnement maths prépa ECG, soutien maths khûbe, cours maths prépa annuel, ' + COMMON_KEYWORDS,
    canonicalUrl: `${STAGES_BASE}/weid-ascension`,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'WeiD Ascension — Accompagnement en mathématiques',
      description:
        'Programme annuel hebdomadaire en mathématiques pour les étudiants de prépa ECG visant les meilleures écoles.',
      url: `${STAGES_BASE}/weid-ascension`,
      provider: PROVIDER,
    },
  },

  'suivi-annuel': {
    title: 'Suivi Annuel WeiD (Wade), prépa privée — Préparer la prépa dès le lycée',
    description:
      "Programme de suivi annuel personnalisé pour les lycéens (Première et Terminale) souhaitant intégrer une classe préparatoire et arriver préparés dès le premier jour.",
    keywords:
      'suivi annuel prépa, préparer la prépa lycée, accompagnement terminale prépa, ' + COMMON_KEYWORDS,
    canonicalUrl: `${STAGES_BASE}/suivi-annuel`,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'Suivi Annuel WeiD',
      description:
        "Programme d'accompagnement annuel personnalisé pour les lycéens préparant leur entrée en classe préparatoire.",
      url: `${STAGES_BASE}/suivi-annuel`,
      provider: PROVIDER,
    },
  },
};

/** SEO de la page liste des stages. */
export const STAGES_INDEX_SEO: StageSeo = {
  title: 'Stages & Pré-rentrée Prépa ECG — WeiD (Wade), prépa privée | Summer Camp, Maths',
  description:
    "Découvrez les stages WeiD : Summer Camp Maths & Sport, stage de pré-rentrée en mathématiques, maths appliquées 2e année et accompagnement annuel. Des programmes intensifs pour réussir en classe préparatoire.",
  keywords:
    'stages prépa ECG, summer camp WeiD, summer camp Wade, stage pré-rentrée maths, stage été prépa, ' +
    COMMON_KEYWORDS,
  canonicalUrl: STAGES_BASE,
  structuredData: {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Stages WeiD — Prépa privée ECG',
    description: 'Liste des stages et programmes complémentaires WeiD pour la classe préparatoire ECG.',
    url: STAGES_BASE,
    isPartOf: { '@type': 'WebSite', name: 'WeiD Education — Enseignement supérieur privé', url: BASE_URL },
  },
};

/**
 * Construit une config SEO à partir d'une ligne Supabase `stages`, en repli
 * lorsque le slug n'a pas d'entrée dédiée dans STAGE_SEO (page dynamique).
 */
export function buildStageSeoFromDb(stage: {
  slug: string | null;
  title: string | null;
  description: string | null;
  subtitle: string | null;
  price_cents?: number | null;
  price_on_request?: boolean | null;
  start_date?: string | null;
  end_date?: string | null;
}): StageSeo {
  const slug = stage.slug ?? '';
  const canonicalUrl = `${STAGES_BASE}/${slug}`;
  const title = `${stage.title ?? 'Stage WeiD'} — WeiD (Wade), prépa privée ECG`;
  const description =
    stage.description?.slice(0, 300) ??
    stage.subtitle ??
    'Stage WeiD pour préparer la classe préparatoire ECG.';

  const structuredData: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: stage.title ?? 'Stage WeiD',
    description,
    url: canonicalUrl,
    provider: PROVIDER,
  };
  if (stage.start_date) {
    structuredData.hasCourseInstance = {
      '@type': 'CourseInstance',
      ...(stage.end_date ? { endDate: stage.end_date } : {}),
      startDate: stage.start_date,
    };
  }
  if (!stage.price_on_request && stage.price_cents) {
    structuredData.offers = {
      '@type': 'Offer',
      price: String(stage.price_cents / 100),
      priceCurrency: 'EUR',
      url: canonicalUrl,
    };
  }

  return { title, description, keywords: COMMON_KEYWORDS, canonicalUrl, structuredData };
}

/** Renvoie la config SEO d'un stage par slug (entrée dédiée prioritaire). */
export function getStageSeo(slug: string | undefined): StageSeo | undefined {
  if (!slug) return undefined;
  return STAGE_SEO[slug];
}
