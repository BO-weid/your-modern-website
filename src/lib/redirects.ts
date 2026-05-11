/**
 * Système de redirections 301 depuis l'ancien site WordPress
 * 
 * Ce fichier mappe les anciennes URLs vers les nouvelles.
 * Les redirections sont effectuées côté client dans App.tsx.
 * 
 * URLs mappées depuis weid.education via Firecrawl le 19/01/2026
 */

export interface RedirectRule {
  from: string;
  to: string;
  exact?: boolean; // Si true, correspondance exacte requise. Sinon, startsWith
}

/**
 * Liste des redirections depuis l'ancien site WordPress weid.education
 * Format: { from: 'ancienne-url', to: 'nouvelle-url', exact?: boolean }
 */
export const redirectRules: RedirectRule[] = [
  // ===== PAGES PRÉPA ECG =====
  { from: '/weid-prepa-ecg-2', to: '/formations/prepa-ecg', exact: true },
  { from: '/weid-prepa-ecg-2/admission', to: '/formations/prepa-ecg/admission' },
  { from: '/weid-prepa-ecg-2/nos-resultats-prepa', to: '/formations/prepa-ecg/resultats' },
  { from: '/weid-prepa-ecg-2/professeurs', to: '/formations/prepa-ecg/professeurs' },
  { from: '/weid-prepa-ecg-2/majeures', to: '/formations/prepa-ecg/majeures' },
  { from: '/weid-prepa-ecg-2/le-campus', to: '/campus' },
  { from: '/weid-prepa-ecg-2/hebergement-et-restauration', to: '/hebergement-restauration' },
  { from: '/weid-prepa-ecg-2/la-vie-a-weid', to: '/formations/prepa-ecg' },
  { from: '/weid-prepa-ecg-2/weid-prepa-stages', to: '/stages' },
  { from: '/temoignages-prepa-ecg', to: '/temoignages' },
  
  // Anciennes URLs prépa HEC (legacy)
  { from: '/prepa-hec', to: '/formations/prepa-ecg' },
  { from: '/prepa-hec/', to: '/formations/prepa-ecg' },
  { from: '/prepa-hec-resultats', to: '/formations/prepa-ecg/resultats' },
  { from: '/prepa-hec-programme', to: '/formations/prepa-ecg' },
  { from: '/prepa-hec-admission', to: '/formations/prepa-ecg/admission' },
  { from: '/prepa-hec-professeurs', to: '/formations/prepa-ecg/professeurs' },
  { from: '/classe-cube', to: '/formations/prepa-ecg/cube' },
  { from: '/khube', to: '/formations/prepa-ecg/cube' },
  { from: '/cube', to: '/formations/prepa-ecg/cube' },
  
  // ===== PRÉPA SCIENTIFIQUE =====
  { from: '/weid-prepa-scientifique', to: '/formations/prepa-mpsi' },
  { from: '/weid-prepa-scientifique/prepa-scientifique-admission', to: '/formations/prepa-mpsi/admission' },
  { from: '/prepa-scientifique', to: '/formations/prepa-mpsi' },
  { from: '/prepa-mpsi', to: '/formations/prepa-mpsi' },
  { from: '/prepa-mp2i', to: '/formations/prepa-mpsi' },
  
  // ===== SCHOOL TALENTS =====
  { from: '/weid-school-talents', to: '/formations/weid-school-talents', exact: true },
  { from: '/weid-school-talents/admission', to: '/formations/weid-school-talents/admission' },
  { from: '/weid-school-talents/notre-philosophie', to: '/formations/weid-school-talents/philosophie' },
  { from: '/weid-school-talents/notre-philosophie-2', to: '/formations/weid-school-talents/philosophie' },
  { from: '/weid-school-talents/les-cours', to: '/formations/weid-school-talents/cours' },
  { from: '/weid-school-talents/f-a-q', to: '/faq' },
  { from: '/talents-admission', to: '/formations/weid-school-talents/admission' },
  { from: '/school-of-talents', to: '/formations/weid-school-talents' },
  { from: '/school-talents', to: '/formations/weid-school-talents' },
  { from: '/bachelor-talents', to: '/formations/weid-school-talents' },
  { from: '/sportifs-haut-niveau', to: '/formations/weid-school-talents' },
  { from: '/artistes', to: '/formations/weid-school-talents' },
  
  // ===== À PROPOS / INSTITUTION =====
  { from: '/notre-histoire', to: '/notre-histoire', exact: true },
  { from: '/notre-vision', to: '/vision-pedagogique' },
  { from: '/qui-sommes-nous', to: '/notre-histoire' },
  { from: '/about', to: '/notre-histoire' },
  { from: '/a-propos', to: '/notre-histoire' },
  { from: '/mentors', to: '/notre-histoire' },
  
  // ===== MEMBRES / ACTIONNAIRES =====
  { from: '/membres', to: '/actionnaires' },
  { from: '/actionnaires', to: '/actionnaires', exact: true },
  // Redirections membres individuels vers la page actionnaires
  { from: '/membres/philippe-gallic', to: '/actionnaires' },
  { from: '/membres/benedicte-ourbak', to: '/actionnaires' },
  { from: '/membres/anne-gaelle-delhaye', to: '/actionnaires' },
  { from: '/membres/claudina-corel', to: '/actionnaires' },
  { from: '/membres/jaime-avila-martinez', to: '/actionnaires' },
  { from: '/membres/juliette-de-dieuleveult', to: '/actionnaires' },
  { from: '/membres/dylan-alezra', to: '/actionnaires' },
  { from: '/membres/michele-marouani', to: '/actionnaires' },
  { from: '/membres/kang-wang', to: '/actionnaires' },
  { from: '/membres/alban-moreau', to: '/actionnaires' },
  { from: '/membres/pierre-henri-chappaz', to: '/actionnaires' },
  { from: '/membres/david-colle-2', to: '/notre-histoire' },
  { from: '/membres/simon-chaussende', to: '/actionnaires' },
  { from: '/membres/david-colle', to: '/notre-histoire' },
  { from: '/membres/severine-schramek', to: '/actionnaires' },
  { from: '/membres/jean-francois-cailleux', to: '/actionnaires' },
  { from: '/membres/david-chataigner', to: '/actionnaires' },
  { from: '/membres/anne-france-grenon', to: '/actionnaires' },
  { from: '/membres/daniel-saadoun', to: '/actionnaires' },
  { from: '/membres/charlotte-audiard', to: '/formations/prepa-ecg/professeurs' },
  { from: '/membres/yeram-kim', to: '/actionnaires' },
  { from: '/membres/charles-beigbeder', to: '/actionnaires' },
  { from: '/membres/emmanuel-attias', to: '/actionnaires' },
  { from: '/membres/francois-wat', to: '/actionnaires' },
  { from: '/membres/daniel-saadoun-2', to: '/actionnaires' },
  { from: '/membres/emmanuel-picard', to: '/actionnaires' },
  { from: '/membres/olivier-huyghues-despointes', to: '/actionnaires' },
  { from: '/membres/etienne-mallengier', to: '/actionnaires' },
  { from: '/membres/pierre-louis-dargenlieu', to: '/actionnaires' },
  { from: '/membres/francois-ratte-2', to: '/actionnaires' },
  { from: '/membres/angel-san-juan', to: '/actionnaires' },
  { from: '/membres/francois-ratte', to: '/actionnaires' },
  { from: '/membres/jacques-malet', to: '/actionnaires' },
  { from: '/membres/blaise-bachofen', to: '/actionnaires' },
  
  // ===== TÉMOIGNAGES =====
  { from: '/temoignages', to: '/temoignages', exact: true },
  { from: '/temoignages/jeanne-fevrier-weid-en-general', to: '/temoignages' },
  { from: '/temoignages/christophe-simond', to: '/temoignages' },
  { from: '/temoignages/thierry-louzier', to: '/temoignages' },
  { from: '/temoignages/christophe-stener', to: '/temoignages' },
  { from: '/temoignages/benjamin-weid-en-general', to: '/temoignages' },
  { from: '/temoignages/adrien-hajeri-weid-en-general', to: '/temoignages' },
  { from: '/temoignages/samantha-cabarrus', to: '/temoignages' },
  { from: '/temoignages/temoignage-parent-test-1', to: '/temoignages' },
  { from: '/avis', to: '/temoignages' },
  { from: '/testimonials', to: '/temoignages' },
  
  // ===== BLOG =====
  { from: '/blog', to: '/blog', exact: true },
  { from: '/blog/category/non-classe', to: '/blog' },
  { from: '/blog/category/actualites', to: '/actualites' },
  { from: '/blog/category/orientation', to: '/blog' },
  { from: '/blog/category/articles-pedagogiques', to: '/blog' },
  { from: '/articles-pedagogiques', to: '/blog' },
  { from: '/blog-orientation', to: '/blog' },
  { from: '/revue-de-presse', to: '/blog' },
  // Auteurs du blog
  { from: '/blog/author/francois-libert', to: '/blog' },
  { from: '/blog/author/benedicte-ourbak', to: '/blog' },
  { from: '/blog/author/david-colle', to: '/blog' },
  { from: '/blog/author/dylan-alezra', to: '/blog' },
  { from: '/blog/author/vivien-blervacque', to: '/blog' },
  { from: '/blog/author/simon-chaussendeweid-one', to: '/blog' },
  // Menu/popup du blog (à ignorer)
  { from: '/blog/jet-popup/membre-biographie-popup', to: '/blog' },
  { from: '/blog/jet-menu/mega-item-796', to: '/blog' },
  { from: '/blog/jet-menu/mega-item-2013', to: '/blog' },
  { from: '/blog/jet-menu/mega-item-557', to: '/blog' },
  { from: '/blog/jet-menu/mega-item-313', to: '/blog' },
  
  // ===== CONTACT / INSCRIPTION =====
  { from: '/nous-rencontrer-2', to: '/portes-ouvertes' },
  { from: '/nous-rencontrer', to: '/portes-ouvertes' },
  { from: '/rdv-calendly', to: '/portes-ouvertes' },
  { from: '/candidater', to: '/candidature' },
  { from: '/inscription', to: '/candidature' },
  { from: '/postuler', to: '/candidature' },
  { from: '/admission', to: '/candidature' },
  { from: '/contact', to: '/contact', exact: true },
  { from: '/nous-contacter', to: '/contact' },
  
  // ===== JPO / ÉVÉNEMENTS =====
  { from: '/journees-portes-ouvertes', to: '/portes-ouvertes' },
  { from: '/jpo', to: '/portes-ouvertes' },
  { from: '/open-day', to: '/portes-ouvertes' },
  { from: '/evenements', to: '/actualites' },
  { from: '/events', to: '/actualites' },
  
  // ===== AUTRES PAGES =====
  { from: '/f-a-q', to: '/faq' },
  { from: '/faq', to: '/faq', exact: true },
  { from: '/questions', to: '/faq' },
  { from: '/partenaires', to: '/partenaires', exact: true },
  { from: '/partners', to: '/partenaires' },
  { from: '/boursiers', to: '/boursiers', exact: true },
  { from: '/bourses', to: '/boursiers' },
  { from: '/bourse', to: '/boursiers' },
  { from: '/scholarships', to: '/boursiers' },
  { from: '/formation-iep', to: '/stages' }, // IEP n'existe plus, redirige vers stages
  
  // ===== RECRUTEMENT =====
  { from: '/travailler-avec-nous', to: '/recrutement' },
  { from: '/enseigner-chez-nous', to: '/recrutement' },
  { from: '/recrutement', to: '/recrutement', exact: true },
  { from: '/careers', to: '/recrutement' },
  { from: '/jobs', to: '/recrutement' },
  { from: '/emploi', to: '/recrutement' },
  
  // ===== PAGES LÉGALES =====
  { from: '/conditions-generales', to: '/mentions-legales' },
  { from: '/mentions-legales', to: '/mentions-legales', exact: true },
  { from: '/legal', to: '/mentions-legales' },
  { from: '/politique-de-confidentialite', to: '/politique-confidentialite' },
  { from: '/privacy', to: '/politique-confidentialite' },
  { from: '/confidentialite', to: '/politique-confidentialite' },
  { from: '/politique-de-cookies-ue', to: '/cookies' },
  { from: '/cookies', to: '/cookies', exact: true },
  
  // ===== GALERIE =====
  { from: '/galerie', to: '/galerie', exact: true },
  { from: '/photos', to: '/galerie' },
  { from: '/gallery', to: '/galerie' },
  
  // ===== BROCHURE =====
  { from: '/demander-une-brochure', to: '/brochure' },
  { from: '/brochure', to: '/brochure', exact: true },
  { from: '/documentation', to: '/brochure' },
  { from: '/telecharger-brochure', to: '/brochure' },
  
  // ===== STAGES =====
  { from: '/stages', to: '/stages', exact: true },
  { from: '/stage-intensif', to: '/stages' },
  { from: '/summer-school', to: '/stages/summer-camp' },
  { from: '/summer-camp', to: '/stages/summer-camp' },
  { from: '/lp/summer-camp', to: '/formations/prepa-ecg/stages/summer-camp' },
  { from: '/lp/summer-camp/merci', to: '/formations/prepa-ecg/stages/summer-camp' },
  
  // ===== PÉDAGOGIE =====
  { from: '/notre-pedagogie', to: '/vision-pedagogique' },
  { from: '/pedagogie', to: '/vision-pedagogique' },
  { from: '/methode', to: '/vision-pedagogique' },
  { from: '/vision', to: '/vision-pedagogique' },
  
  // ===== CAMPUS =====
  { from: '/le-campus', to: '/campus' },
  { from: '/locaux', to: '/campus' },
  { from: '/paris-16', to: '/campus' },
  
  // ===== ACTUALITÉS =====
  { from: '/actualites', to: '/actualites', exact: true },
  { from: '/news', to: '/actualites' },
];

/**
 * Trouve la redirection correspondante pour un chemin donné
 * @param pathname Le chemin actuel de l'URL
 * @returns L'URL de destination ou null si pas de redirection
 */
export function findRedirect(pathname: string): string | null {
  // Normaliser le pathname (enlever le slash final sauf pour la racine)
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/$/, '');
  
  for (const rule of redirectRules) {
    const normalizedFrom = rule.from.replace(/\/$/, '');
    
    if (rule.exact) {
      if (normalizedPath === normalizedFrom) {
        return rule.to;
      }
    } else {
      // Pour les règles non-exactes, on vérifie si le chemin commence par l'ancien chemin
      if (normalizedPath === normalizedFrom || normalizedPath.startsWith(normalizedFrom + '/')) {
        // Si c'est une sous-page, on préserve le reste du chemin
        if (normalizedPath.startsWith(normalizedFrom + '/')) {
          const suffix = normalizedPath.substring(normalizedFrom.length);
          return rule.to + suffix;
        }
        return rule.to;
      }
    }
  }
  
  return null;
}

/**
 * Vérifie si un chemin est une ancienne URL WordPress
 * (pour le logging et analytics)
 */
export function isLegacyWordPressUrl(pathname: string): boolean {
  return findRedirect(pathname) !== null;
}
