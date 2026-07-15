import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { ScrollToTop } from "@/components/ascension/ScrollToTop";
import { SiteLayout } from "@/components/ascension/SiteLayout";
import { useMetaPixelPageView } from "@/hooks/useMetaPixel";
import { rememberAttribution } from "@/lib/ascension/tracking";

// ---- Pages du site Ascension (rendues DANS la coque : Navbar + Footer) ----
import Index from "@/pages/ascension/Index";
import Admission from "@/pages/ascension/Admission";
import AdmissionCarre from "@/pages/ascension/AdmissionCarre";
import AdmissionCube from "@/pages/ascension/AdmissionCube";
import AdmissionProcessus from "@/pages/ascension/AdmissionProcessus";
import Connexion from "@/pages/ascension/Connexion";
import NotreOffre from "@/pages/ascension/NotreOffre";
import OffreAccompagnement from "@/pages/ascension/OffreAccompagnement";
import OffreMatieres from "@/pages/ascension/OffreMatieres";
import OffreResultats from "@/pages/ascension/OffreResultats";
import MentionsLegales from "@/pages/ascension/MentionsLegales";
import NousRencontrer from "@/pages/ascension/NousRencontrer";
import PolitiqueConfidentialite from "@/pages/ascension/PolitiqueConfidentialite";
import PreviewDaily from "@/pages/ascension/PreviewDaily";
import PreviewDissertation from "@/pages/ascension/PreviewDissertation";
import QuiSommesNous from "@/pages/ascension/QuiSommesNous";
import QuiEquipe from "@/pages/ascension/QuiEquipe";
import VisionPedagogique from "@/pages/ascension/VisionPedagogique";
import Partenariats from "@/pages/ascension/Partenariats";

// ---- Landing page (HORS coque : ni navbar ni footer) ----
import LpAscension from "@/pages/ascension/LpAscension";

/*
  ============================================================================
  SOUS-APPLICATION « ASCENSION »
  ----------------------------------------------------------------------------
  Coque montée À LA RACINE uniquement sur le sous-domaine
  ascension.weid.education (ou en aperçu via ?ascension=1), via le fork
  d'hôte placé en tête de src/App.tsx. Sur le domaine normal, le site
  principal reste intact : ce composant n'est jamais monté.

  Comme Ascension est monté à la racine, ses liens internes absolus
  (/temoignages, /admission, …) fonctionnent tels quels — on NE les réécrit
  pas. Cette sous-app a son PROPRE <BrowserRouter> (indépendant du routeur du
  site principal), sa propre coque <SiteLayout> (Navbar/Footer/TopBanner
  d'Ascension — JAMAIS la Navbar/Footer/Layout du site principal), son
  <ScrollToTop>. (Site PUBLIC depuis le lancement — plus de porte privée ni de
  noindex ; l'index.html partagé reste « index, follow ».)

  Le conteneur `.ascension-root` porte les surcharges typographiques scopées
  (font Playfair pour `font-display`/h1-h3, cf. src/index.css) sans affecter
  le site principal.

  Le routage MIROITE exactement la table de routes de la source
  (ascension-lovable/src/App.tsx) : mêmes chemins, même coque, mêmes
  redirections (ex-redirects 308 → <Navigate replace>), + /lp/ascension hors
  coque.
  ============================================================================
*/
/*
  Tracking Meta de la coque : le fork d'hôte (src/App.tsx) monte AscensionApp
  AVANT le composant du site principal qui déclenche les PageView — sans ce
  composant, le pixel (initialisé dans index.html) ne verrait AUCUNE navigation
  sur le sous-domaine. Doit vivre SOUS <BrowserRouter> (useLocation).
*/
function AscensionTracking() {
  useMetaPixelPageView();
  // Mémorise utm_* + fbclid à l'arrivée (cf. src/lib/ascension/tracking.ts).
  useEffect(() => {
    rememberAttribution();
  }, []);
  return null;
}

export default function AscensionApp() {
  // Site Ascension PUBLIC depuis le lancement (juillet 2026) : plus de
  // <PrivateGate>, et plus d'injection de « noindex » → le site est
  // référençable. (L'index.html partagé reste « index, follow ».)
  return (
    <div className="ascension-root">
      <BrowserRouter>
          <ScrollToTop />
          <AscensionTracking />
          <Routes>
            {/* Site (avec Navbar + Footer) */}
            <Route element={<SiteLayout />}>
              <Route path="/" element={<Index />} />

              <Route path="/admission" element={<Admission />} />
              <Route path="/admission/je-suis-carre" element={<AdmissionCarre />} />
              <Route path="/admission/je-suis-cube" element={<AdmissionCube />} />
              <Route path="/admission/processus-admission" element={<AdmissionProcessus />} />

              <Route path="/qui-sommes-nous" element={<QuiSommesNous />} />
              <Route path="/qui-sommes-nous/vision-pedagogique" element={<VisionPedagogique />} />
              {/* Ex-page « L'histoire de WeiD » → son contenu vit dans le dépliant
                  « Qu'est-ce que WeiD ? » de la page Vision pédagogique. */}
              <Route path="/qui-sommes-nous/histoire-weid" element={<Navigate to="/qui-sommes-nous/vision-pedagogique" replace />} />
              <Route path="/qui-sommes-nous/equipe-pedagogique" element={<QuiEquipe />} />
              <Route path="/qui-sommes-nous/partenariats" element={<Partenariats />} />

              {/* Notre offre (remplace l'ancien onglet « Le programme ») */}
              <Route path="/notre-offre" element={<NotreOffre />} />
              <Route path="/notre-offre/accompagnement" element={<OffreAccompagnement />} />
              <Route path="/notre-offre/matieres" element={<OffreMatieres />} />
              <Route path="/notre-offre/resultats" element={<OffreResultats />} />

              {/* Les témoignages vivent désormais sur le hub « Qu'est-ce qu'Ascension ? ». */}
              <Route path="/temoignages" element={<Navigate to="/qui-sommes-nous" replace />} />
              <Route path="/nous-rencontrer" element={<NousRencontrer />} />
              <Route path="/connexion" element={<Connexion />} />
              <Route path="/preview-daily" element={<PreviewDaily />} />
              <Route path="/preview-dissertation" element={<PreviewDissertation />} />

              <Route path="/mentions-legales" element={<MentionsLegales />} />
              <Route path="/politique-de-confidentialite" element={<PolitiqueConfidentialite />} />

              {/* Anciennes URLs → nouvelles pages (ex-redirects 308 de next.config.ts) */}
              <Route path="/notre-methode" element={<Navigate to="/notre-offre/accompagnement" replace />} />
              <Route path="/qui-sommes-nous/methode" element={<Navigate to="/notre-offre/accompagnement" replace />} />
              {/* « Le programme »/« plateforme » : onglet supprimé en V1 → on
                  renvoie ces anciennes URLs vers « Notre offre ». */}
              <Route path="/la-plateforme" element={<Navigate to="/notre-offre/matieres" replace />} />
              <Route path="/le-programme" element={<Navigate to="/notre-offre" replace />} />
              <Route path="/le-programme/mathematiques" element={<Navigate to="/notre-offre/matieres" replace />} />
              <Route path="/le-programme/matieres" element={<Navigate to="/notre-offre/matieres" replace />} />
              <Route path="/le-programme/accompagnement" element={<Navigate to="/notre-offre/accompagnement" replace />} />
              <Route path="/le-programme/plateforme" element={<Navigate to="/notre-offre/matieres" replace />} />
              {/* « Notre histoire » a fusionné dans « Notre vision pédagogique ». */}
              <Route path="/qui-sommes-nous/histoire" element={<Navigate to="/qui-sommes-nous/vision-pedagogique" replace />} />
              <Route path="/resultats" element={<Navigate to="/qui-sommes-nous" replace />} />
              <Route path="/resultats-admission" element={<Navigate to="/qui-sommes-nous" replace />} />
              <Route path="/resultats-admission/temoignages" element={<Navigate to="/qui-sommes-nous" replace />} />
              <Route path="/resultats-admission/admission" element={<Navigate to="/admission/processus-admission" replace />} />

              {/* Toute autre URL inconnue → accueil */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>

            {/* Landing page hors coque */}
            <Route path="/lp/ascension" element={<LpAscension />} />
          </Routes>
        </BrowserRouter>
    </div>
  );
}
