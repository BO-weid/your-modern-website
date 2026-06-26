import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ScrollToTop } from "@/components/ScrollToTop";
import { RedirectHandler } from "@/components/RedirectHandler";
import { AuthProvider } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import CookieConsent from "@/components/CookieConsent";
import PostHogTracker from "@/components/PostHogTracker";
import CalendlyWidget from "@/components/CalendlyWidget";
import AnalyticsTracker from "@/hooks/useAnalyticsTracker";
import { useMetaPixelPageView } from "@/hooks/useMetaPixel";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Unsubscribe from "./pages/Unsubscribe";
import PrepaECG from "./pages/formations/PrepaECG";
import PrepaECGResultats from "./pages/formations/PrepaECGResultats";
import PrepaECGProfesseurs from "./pages/formations/PrepaECGProfesseurs";
import PrepaECGCube from "./pages/formations/PrepaECGCube";
import PrepaECGMajeures from "./pages/formations/PrepaECGMajeures";
import PrepaECGAdmission from "./pages/formations/PrepaECGAdmission";
import PrepaMPSI from "./pages/formations/PrepaMPSI";
import PrepaMPSIDediee from "./pages/formations/PrepaMPSIDediee";
import PrepaPCSI from "./pages/formations/PrepaPCSI";
import PrepaMP52 from "./pages/formations/PrepaMP52";
import PrepaMPSIProfesseurs from "./pages/formations/PrepaMPSIProfesseurs";
import PrepaMPSIObjectifs from "./pages/formations/PrepaMPSIObjectifs";
import PrepaMPSIProgramme from "./pages/formations/PrepaMPSIProgramme";
import PrepaMPSIProgrammeOfficiel from "./pages/formations/PrepaMPSIProgrammeOfficiel";
import PrepaMPSIAdmission from "./pages/formations/PrepaMPSIAdmission";
import SchoolTalents from "./pages/formations/SchoolTalents";
import SchoolTalentsPhilosophie from "./pages/formations/SchoolTalentsPhilosophie";
import SchoolTalentsAdmission from "./pages/formations/SchoolTalentsAdmission";
import SchoolTalentsCours from "./pages/formations/SchoolTalentsCours";
import SchoolTalentsTemoignages from "./pages/formations/SchoolTalentsTemoignages";
import SchoolTalentsProfesseurs from "./pages/formations/SchoolTalentsProfesseurs";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Actualites from "./pages/Actualites";
import ContactPage from "./pages/ContactPage";
import NotreHistoire from "./pages/NotreHistoire";
import VisionPedagogique from "./pages/VisionPedagogique";
import Campus from "./pages/Campus";
import Partenaires from "./pages/Partenaires";
import Temoignages from "./pages/Temoignages";
import StagesIndex from "./pages/stages/StagesIndex";
import StagePage from "./pages/stages/StagePage";
import StageSummerSchool from "./pages/stages/StageSummerSchool";
import SummerCampInscription from "./pages/stages/SummerCampInscription";
import StageConfirmation from "./pages/stages/StageConfirmation";
import StagePayment from "./pages/stages/StagePayment";
import StageMathsApp2A from "./pages/stages/StageMathsApp2A";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminBlog from "./pages/admin/AdminBlog";
import AdminCRM from "./pages/admin/AdminCRM";
import AdminFormations from "./pages/admin/AdminFormations";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminBrochures from "./pages/admin/AdminBrochures";
import AdminPortesOuvertes from "./pages/admin/AdminPortesOuvertes";
import AdminImport from "./pages/admin/AdminImport";
import AdminCandidatures from "./pages/admin/AdminCandidatures";
import AdminTestMaths from "./pages/admin/AdminTestMaths";
import AdminRecrutement from "./pages/admin/AdminRecrutement";
import AdminAideDecisionKhube from "./pages/admin/AdminAideDecisionKhube";
import AdminStages from "./pages/admin/AdminStages";
import AdminProfessors from "./pages/admin/AdminProfessors";
import AdminTemoignages from "./pages/admin/AdminTemoignages";
import AdminLinkAudit from "./pages/admin/AdminLinkAudit";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminResetPassword from "./pages/admin/AdminResetPassword";
import AdminSetPassword from "./pages/admin/AdminSetPassword";
import AdminUpdatePassword from "./pages/admin/AdminUpdatePassword";
import AdminVideos from "./pages/admin/AdminVideos";
import AdminWorkflowEditor from "./pages/admin/AdminWorkflowEditor";
import AdminMarketing from "./pages/admin/AdminMarketing";
import AdminEmailVisualEditor from "./pages/admin/AdminEmailVisualEditor";
import AdminRegie from "./pages/admin/AdminRegie";
import AdminEvenements from "./pages/admin/AdminEvenements";
import AdminInbox from "./pages/admin/AdminInbox";
import AdminBlogImport from "./pages/admin/AdminBlogImport";
import AdminInscriptionsEvenements from "./pages/admin/AdminInscriptionsEvenements";
import Admin404Audit from "./pages/admin/Admin404Audit";
import AdminLandingPages from "./pages/admin/AdminLandingPages";
import ProfessorLogin from "./pages/professor/ProfessorLogin";
import ProfessorCandidatures from "./pages/professor/ProfessorCandidatures";
import ProfessorCandidatureDetail from "./pages/professor/ProfessorCandidatureDetail";
import ProfessorLayout from "./components/professor/ProfessorLayout";
import LandingPage from "./pages/LandingPage";
import LandingPageThankYou from "./pages/LandingPageThankYou";
import WeidPrepa from "./pages/landing/WeidPrepa";
import WeidPrepaThankYou from "./pages/landing/WeidPrepaThankYou";
import AdminLandingPageStats from "./pages/admin/AdminLandingPageStats";
import AdminPublicite from "./pages/admin/AdminPublicite";
import AdminInscriptionsFinales from "./pages/admin/AdminInscriptionsFinales";
import AdminCRMTalents from "./pages/admin/AdminCRMTalents";

import AdminCampaignWizard from "./pages/admin/AdminCampaignWizard";
import AdminCampaignDetail from "./pages/admin/AdminCampaignDetail";
import AdminSummerCamp from "./pages/admin/AdminSummerCamp";
import InscriptionFinale from "./pages/InscriptionFinale";
import InscriptionTestMaths from "./pages/InscriptionTestMaths";
import Brochure from "./pages/Brochure";
import BrochureFileRedirect from "./pages/BrochureFileRedirect";
import PortesOuvertes from "./pages/PortesOuvertes";
import JPOConfirmation from "./pages/JPOConfirmation";
import MerciParcoursup from "./pages/MerciParcoursup";
import Candidature from "./pages/Candidature";
import Recrutement from "./pages/Recrutement";
import AssisterCours from "./pages/AssisterCours";
import Actionnaires from "./pages/Actionnaires";
import HebergementRestauration from "./pages/HebergementRestauration";
import MentionsLegales from "./pages/MentionsLegales";
import PolitiqueConfidentialite from "./pages/PolitiqueConfidentialite";
import Cookies from "./pages/Cookies";
import Boursiers from "./pages/Boursiers";
import FAQ from "./pages/FAQ";
import Galerie from "./pages/Galerie";
import EvenementInscription from "./pages/EvenementInscription";
import CoursParticuliersLanding from "./pages/cours-particuliers/CoursParticuliersLanding";
import CreditImpotAICI from "./pages/cours-particuliers/CreditImpotAICI";
import NotreAgrementSAP from "./pages/cours-particuliers/NotreAgrementSAP";
import DemandeDeDevis from "./pages/cours-particuliers/DemandeDeDevis";
import CGVCoursParticuliers from "./pages/CGVCoursParticuliers";
import AscensionApp from "./AscensionApp";

const queryClient = new QueryClient();

// Ce composant est séparé pour pouvoir utiliser useMetaPixelPageView,
// qui doit être à l'intérieur de <BrowserRouter>.
const AppContent = () => {
  useMetaPixelPageView();

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/unsubscribe" element={<Unsubscribe />} />
        <Route path="/desinscription" element={<Unsubscribe />} />
        <Route path="/lp/weid-prepa" element={<WeidPrepa />} />
        <Route path="/lp/weid-prepa/merci" element={<WeidPrepaThankYou />} />
        <Route path="/lp/:slug" element={<LandingPage />} />
        <Route path="/lp/:slug/merci" element={<LandingPageThankYou />} />
        <Route path="/formations/prepa-ecg" element={<PrepaECG />} />
        <Route path="/formations/prepa-ecg/resultats" element={<PrepaECGResultats />} />
        <Route path="/formations/prepa-ecg/professeurs" element={<PrepaECGProfesseurs />} />
        <Route path="/formations/prepa-ecg/khube" element={<PrepaECGCube />} />
        <Route path="/formations/prepa-ecg/cube" element={<Navigate to="/formations/prepa-ecg/khube" replace />} />
        <Route path="/formations/prepa-ecg/majeures" element={<PrepaECGMajeures />} />
        <Route path="/formations/prepa-ecg/admission" element={<PrepaECGAdmission />} />
        <Route path="/formations/prepa-ecg/stages" element={<StagesIndex />} />
        <Route path="/formations/prepa-ecg/stages/confirmation" element={<StageConfirmation />} />
        <Route path="/formations/prepa-ecg/stages/summer-camp" element={<StageSummerSchool />} />
        <Route path="/formations/prepa-ecg/stages/summer-camp/inscription" element={<SummerCampInscription />} />
        <Route path="/formations/prepa-ecg/stages/:slug/paiement" element={<StagePayment />} />
        <Route path="/formations/prepa-ecg/stages/maths-appliquees-2a" element={<StageMathsApp2A />} />
        <Route path="/formations/prepa-ecg/stages/:slug" element={<StagePage />} />
        <Route path="/formations/prepa-scientifique" element={<PrepaMPSI />} />
        <Route path="/formations/prepa-scientifique/professeurs" element={<PrepaMPSIProfesseurs />} />
        <Route path="/formations/prepa-scientifique/objectifs" element={<PrepaMPSIObjectifs />} />
        <Route path="/formations/prepa-scientifique/programme" element={<PrepaMPSIProgramme />} />
        <Route path="/formations/prepa-scientifique/programme-officiel" element={<PrepaMPSIProgrammeOfficiel />} />
        <Route path="/formations/prepa-scientifique/admission" element={<PrepaMPSIAdmission />} />
        <Route path="/formations/prepa-scientifique/equipe" element={<PrepaMPSIProfesseurs />} />
                    <Route path="/formations/prepa-scientifique/mpsi" element={<PrepaMPSIDediee />} />
                                <Route path="/formations/prepa-scientifique/pcsi" element={<PrepaPCSI />} />
                                <Route path="/formations/prepa-scientifique/mp-52" element={<PrepaMP52 />} />
                                            <Route path="/formations/prepa-mpsi" element={<Navigate to="/formations/prepa-scientifique" replace />} />
                                                        <Route path="/formations/prepa-mpsi/*" element={<Navigate to="/formations/prepa-scientifique" replace />} />
        <Route path="/formations/weid-school-talents" element={<SchoolTalents />} />
        <Route path="/formations/weid-school-talents/philosophie" element={<SchoolTalentsPhilosophie />} />
        <Route path="/formations/weid-school-talents/cursus" element={<SchoolTalentsCours />} />
        <Route path="/formations/weid-school-talents/temoignages" element={<SchoolTalentsTemoignages />} />
        <Route path="/formations/weid-school-talents/admission" element={<SchoolTalentsAdmission />} />
        <Route path="/formations/weid-school-talents/equipe" element={<SchoolTalentsProfesseurs />} />
        <Route path="/formations/school-talents" element={<Navigate to="/formations/weid-school-talents" replace />} />
        <Route path="/formations/school-talents/philosophie" element={<Navigate to="/formations/weid-school-talents/philosophie" replace />} />
        <Route path="/formations/school-talents/cours" element={<Navigate to="/formations/weid-school-talents/cursus" replace />} />
        <Route path="/formations/school-talents/temoignages" element={<Navigate to="/formations/weid-school-talents/temoignages" replace />} />
        <Route path="/formations/school-talents/admission" element={<Navigate to="/formations/weid-school-talents/admission" replace />} />
        <Route path="/formations/school-talents/equipe" element={<Navigate to="/formations/weid-school-talents/equipe" replace />} />
        <Route path="/actualites" element={<Actualites />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/notre-histoire" element={<NotreHistoire />} />
        <Route path="/vision-pedagogique" element={<VisionPedagogique />} />
        <Route path="/campus" element={<Campus />} />
        <Route path="/partenaires" element={<Partenaires />} />
        <Route path="/temoignages" element={<Temoignages />} />
        <Route path="/brochure" element={<Brochure />} />
        <Route path="/brochures/:filename" element={<BrochureFileRedirect />} />
        <Route path="/portes-ouvertes" element={<PortesOuvertes />} />
        <Route path="/jpo-confirmation" element={<JPOConfirmation />} />
        <Route path="/merci-parcoursup" element={<MerciParcoursup />} />
        <Route path="/candidature" element={<Candidature />} />
        <Route path="/recrutement" element={<Recrutement />} />
        <Route path="/assister-cours" element={<AssisterCours />} />
        <Route path="/actionnaires" element={<Actionnaires />} />
        <Route path="/hebergement-restauration" element={<HebergementRestauration />} />
        <Route path="/mentions-legales" element={<MentionsLegales />} />
        <Route path="/politique-confidentialite" element={<PolitiqueConfidentialite />} />
        <Route path="/cookies" element={<Cookies />} />
        <Route path="/boursiers" element={<Boursiers />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/galerie" element={<Galerie />} />
        {/* Admin routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/blog" element={<AdminBlog />} />
        <Route path="/admin/crm" element={<AdminCRM />} />
        <Route path="/admin/contacts" element={<AdminCRM />} />
        <Route path="/admin/formations" element={<AdminFormations />} />
        <Route path="/admin/analytics" element={<AdminAnalytics />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
        <Route path="/admin/brochures" element={<AdminBrochures />} />
        <Route path="/admin/portes-ouvertes" element={<AdminPortesOuvertes />} />
        <Route path="/admin/import" element={<AdminImport />} />
        <Route path="/admin/candidatures" element={<AdminCandidatures />} />
        <Route path="/admin/aide-decision-khube" element={<AdminAideDecisionKhube />} />
        <Route path="/admin/test-maths" element={<AdminTestMaths />} />
        <Route path="/admin/recrutement" element={<AdminRecrutement />} />
        <Route path="/admin/stages" element={<AdminStages />} />
        <Route path="/admin/professeurs" element={<AdminProfessors />} />
        <Route path="/admin/emails" element={<Navigate to="/admin/marketing/emails" replace />} />
        <Route path="/admin/temoignages" element={<AdminTemoignages />} />
        <Route path="/admin/audit-liens" element={<AdminLinkAudit />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/reset-password" element={<AdminResetPassword />} />
        <Route path="/admin/set-password" element={<AdminSetPassword />} />
        <Route path="/admin/update-password" element={<AdminUpdatePassword />} />
        <Route path="/admin/videos" element={<AdminVideos />} />
        <Route path="/admin/workflows" element={<Navigate to="/admin/marketing/workflows" replace />} />
        <Route path="/admin/workflows/:id" element={<AdminWorkflowEditor />} />
        <Route path="/admin/email-templates" element={<Navigate to="/admin/marketing/templates" replace />} />
        <Route path="/admin/email-editor" element={<AdminEmailVisualEditor />} />
        <Route path="/admin/marketing" element={<AdminMarketing />} />
        <Route path="/admin/marketing/:tab" element={<AdminMarketing />} />
        <Route path="/admin/regie" element={<AdminRegie />} />
        <Route path="/admin/regie/:tab" element={<AdminRegie />} />
        <Route path="/admin/evenements" element={<AdminEvenements />} />
        <Route path="/admin/inbox" element={<AdminInbox />} />
        <Route path="/admin/blog-import" element={<AdminBlogImport />} />
        <Route path="/admin/inscriptions-evenements" element={<AdminInscriptionsEvenements />} />
        <Route path="/admin/erreurs-404" element={<Admin404Audit />} />
        <Route path="/admin/landing-pages" element={<AdminLandingPages />} />
        <Route path="/admin/landing-pages/:id/stats" element={<AdminLandingPageStats />} />
        <Route path="/admin/publicite" element={<AdminPublicite />} />
        <Route path="/admin/inscriptions-finales" element={<AdminInscriptionsFinales />} />
        <Route path="/admin/crm-talents" element={<AdminCRMTalents />} />
        <Route path="/admin/summer-camp" element={<AdminSummerCamp />} />
        <Route path="/admin/campaigns" element={<Navigate to="/admin/marketing/campaigns" replace />} />
        <Route path="/admin/campaigns/new" element={<AdminCampaignWizard />} />
        <Route path="/admin/campaigns/:id/edit" element={<AdminCampaignWizard />} />
        <Route path="/admin/campaigns/:id" element={<AdminCampaignDetail />} />
        {/* Professor routes */}
        <Route path="/professeur/login" element={<ProfessorLogin />} />
        <Route path="/professeur" element={<ProfessorLayout title="Candidatures"><ProfessorCandidatures /></ProfessorLayout>} />
        <Route path="/professeur/candidature/:id" element={<ProfessorLayout title="Détail candidature"><ProfessorCandidatureDetail /></ProfessorLayout>} />
        <Route path="/inscription-finale" element={<InscriptionFinale />} />
        <Route path="/evenement/:slug" element={<EvenementInscription />} />
        <Route path="/test-maths" element={<InscriptionTestMaths />} />
        <Route path="/cours-particuliers" element={<CoursParticuliersLanding />} />
        <Route path="/cours-particuliers/credit-impot" element={<CreditImpotAICI />} />
        <Route path="/cours-particuliers/notre-agrement-sap" element={<NotreAgrementSAP />} />
        <Route path="/cours-particuliers/demande-de-devis" element={<DemandeDeDevis />} />
        <Route path="/cgv-cours-particuliers" element={<CGVCoursParticuliers />} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
};

const App = () => {
  // ===========================================================================
  // FORK D'HÔTE — sous-application « Ascension »
  // ---------------------------------------------------------------------------
  // Sur le sous-domaine ascension.weid.education (ou en aperçu via ?ascension=1,
  // persisté en sessionStorage pour que la navigation conserve le mode ;
  // ?ascension=0 pour en sortir), on monte la coque Ascension À LA RACINE et on
  // court-circuite tout le site principal. Sur le domaine normal, ce bloc est
  // inerte et le site WeiD se comporte exactement comme avant (rien d'autre
  // n'est modifié ci-dessous).
  // ===========================================================================
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const qs =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();
  if (qs.get("ascension") === "1") {
    try {
      sessionStorage.setItem("asc-app", "1");
    } catch {
      /* sessionStorage indisponible */
    }
  }
  if (qs.get("ascension") === "0") {
    try {
      sessionStorage.removeItem("asc-app");
    } catch {
      /* sessionStorage indisponible */
    }
  }
  const forced = (() => {
    try {
      return sessionStorage.getItem("asc-app") === "1";
    } catch {
      return false;
    }
  })();
  const isAscension =
    host === "ascension.weid.education" || host.startsWith("ascension.") || forced;
  if (isAscension) return <AscensionApp />;

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <RedirectHandler />
            <CookieConsent />
            <CalendlyWidget />
            <AnalyticsTracker />
            <PostHogTracker />
            <AppContent />
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
