import { lazy, Suspense } from "react";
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
const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"));
const PrepaECG = lazy(() => import("./pages/formations/PrepaECG"));
const PrepaECGResultats = lazy(() => import("./pages/formations/PrepaECGResultats"));
const PrepaECGProfesseurs = lazy(() => import("./pages/formations/PrepaECGProfesseurs"));
const PrepaECGCube = lazy(() => import("./pages/formations/PrepaECGCube"));
const PrepaECGMajeures = lazy(() => import("./pages/formations/PrepaECGMajeures"));
const PrepaECGAdmission = lazy(() => import("./pages/formations/PrepaECGAdmission"));
const PrepaMPSI = lazy(() => import("./pages/formations/PrepaMPSI"));
const PrepaMPSIDediee = lazy(() => import("./pages/formations/PrepaMPSIDediee"));
const PrepaPCSI = lazy(() => import("./pages/formations/PrepaPCSI"));
const PrepaMP52 = lazy(() => import("./pages/formations/PrepaMP52"));
const PrepaMPSIProfesseurs = lazy(() => import("./pages/formations/PrepaMPSIProfesseurs"));
const PrepaMPSIObjectifs = lazy(() => import("./pages/formations/PrepaMPSIObjectifs"));
const PrepaMPSIProgramme = lazy(() => import("./pages/formations/PrepaMPSIProgramme"));
const PrepaMPSIProgrammeOfficiel = lazy(() => import("./pages/formations/PrepaMPSIProgrammeOfficiel"));
const PrepaMPSIAdmission = lazy(() => import("./pages/formations/PrepaMPSIAdmission"));
const SchoolTalents = lazy(() => import("./pages/formations/SchoolTalents"));
const SchoolTalentsPhilosophie = lazy(() => import("./pages/formations/SchoolTalentsPhilosophie"));
const SchoolTalentsAdmission = lazy(() => import("./pages/formations/SchoolTalentsAdmission"));
const SchoolTalentsCours = lazy(() => import("./pages/formations/SchoolTalentsCours"));
const SchoolTalentsTemoignages = lazy(() => import("./pages/formations/SchoolTalentsTemoignages"));
const SchoolTalentsProfesseurs = lazy(() => import("./pages/formations/SchoolTalentsProfesseurs"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Actualites = lazy(() => import("./pages/Actualites"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const NotreHistoire = lazy(() => import("./pages/NotreHistoire"));
const VisionPedagogique = lazy(() => import("./pages/VisionPedagogique"));
const Campus = lazy(() => import("./pages/Campus"));
const Partenaires = lazy(() => import("./pages/Partenaires"));
const Temoignages = lazy(() => import("./pages/Temoignages"));
const StagesIndex = lazy(() => import("./pages/stages/StagesIndex"));
const StagePage = lazy(() => import("./pages/stages/StagePage"));
const StageSummerSchool = lazy(() => import("./pages/stages/StageSummerSchool"));
const SummerCampInscription = lazy(() => import("./pages/stages/SummerCampInscription"));
const StageConfirmation = lazy(() => import("./pages/stages/StageConfirmation"));
const StagePayment = lazy(() => import("./pages/stages/StagePayment"));
const StageMathsApp2A = lazy(() => import("./pages/stages/StageMathsApp2A"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminBlog = lazy(() => import("./pages/admin/AdminBlog"));
const AdminCRM = lazy(() => import("./pages/admin/AdminCRM"));
const AdminFormations = lazy(() => import("./pages/admin/AdminFormations"));
const AdminAnalytics = lazy(() => import("./pages/admin/AdminAnalytics"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminBrochures = lazy(() => import("./pages/admin/AdminBrochures"));
const AdminPortesOuvertes = lazy(() => import("./pages/admin/AdminPortesOuvertes"));
const AdminImport = lazy(() => import("./pages/admin/AdminImport"));
const AdminCandidatures = lazy(() => import("./pages/admin/AdminCandidatures"));
const AdminTestMaths = lazy(() => import("./pages/admin/AdminTestMaths"));
const AdminRecrutement = lazy(() => import("./pages/admin/AdminRecrutement"));
const AdminAideDecisionKhube = lazy(() => import("./pages/admin/AdminAideDecisionKhube"));
const AdminStages = lazy(() => import("./pages/admin/AdminStages"));
const AdminProfessors = lazy(() => import("./pages/admin/AdminProfessors"));
const AdminTemoignages = lazy(() => import("./pages/admin/AdminTemoignages"));
const AdminLinkAudit = lazy(() => import("./pages/admin/AdminLinkAudit"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminResetPassword = lazy(() => import("./pages/admin/AdminResetPassword"));
const AdminSetPassword = lazy(() => import("./pages/admin/AdminSetPassword"));
const AdminUpdatePassword = lazy(() => import("./pages/admin/AdminUpdatePassword"));
const AdminVideos = lazy(() => import("./pages/admin/AdminVideos"));
const AdminWorkflowEditor = lazy(() => import("./pages/admin/AdminWorkflowEditor"));
const AdminMarketing = lazy(() => import("./pages/admin/AdminMarketing"));
const AdminEmailVisualEditor = lazy(() => import("./pages/admin/AdminEmailVisualEditor"));
const AdminRegie = lazy(() => import("./pages/admin/AdminRegie"));
const AdminEvenements = lazy(() => import("./pages/admin/AdminEvenements"));
const AdminInbox = lazy(() => import("./pages/admin/AdminInbox"));
const AdminBlogImport = lazy(() => import("./pages/admin/AdminBlogImport"));
const AdminInscriptionsEvenements = lazy(() => import("./pages/admin/AdminInscriptionsEvenements"));
const Admin404Audit = lazy(() => import("./pages/admin/Admin404Audit"));
const AdminLandingPages = lazy(() => import("./pages/admin/AdminLandingPages"));
const ProfessorLogin = lazy(() => import("./pages/professor/ProfessorLogin"));
const ProfessorCandidatures = lazy(() => import("./pages/professor/ProfessorCandidatures"));
const ProfessorCandidatureDetail = lazy(() => import("./pages/professor/ProfessorCandidatureDetail"));
import ProfessorLayout from "./components/professor/ProfessorLayout";
const LandingPage = lazy(() => import("./pages/LandingPage"));
const LandingPageThankYou = lazy(() => import("./pages/LandingPageThankYou"));
const WeidPrepa = lazy(() => import("./pages/landing/WeidPrepa"));
const WeidPrepaThankYou = lazy(() => import("./pages/landing/WeidPrepaThankYou"));
const AdminLandingPageStats = lazy(() => import("./pages/admin/AdminLandingPageStats"));
const AdminPublicite = lazy(() => import("./pages/admin/AdminPublicite"));
const AdminInscriptionsFinales = lazy(() => import("./pages/admin/AdminInscriptionsFinales"));
const AdminCertificatsScolarite = lazy(() => import("./pages/admin/AdminCertificatsScolarite"));
const AdminGestionClasses = lazy(() => import("./pages/admin/AdminGestionClasses"));
const AdminCRMTalents = lazy(() => import("./pages/admin/AdminCRMTalents"));

const AdminCampaignWizard = lazy(() => import("./pages/admin/AdminCampaignWizard"));
const AdminCampaignDetail = lazy(() => import("./pages/admin/AdminCampaignDetail"));
const AdminSummerCamp = lazy(() => import("./pages/admin/AdminSummerCamp"));
const AdminChatbotConversations = lazy(() => import("./pages/admin/AdminChatbotConversations"));
const InscriptionFinale = lazy(() => import("./pages/InscriptionFinale"));
const InscriptionTestMaths = lazy(() => import("./pages/InscriptionTestMaths"));
const Brochure = lazy(() => import("./pages/Brochure"));
const BrochureFileRedirect = lazy(() => import("./pages/BrochureFileRedirect"));
const PortesOuvertes = lazy(() => import("./pages/PortesOuvertes"));
const JPOConfirmation = lazy(() => import("./pages/JPOConfirmation"));
const MerciParcoursup = lazy(() => import("./pages/MerciParcoursup"));
const Candidature = lazy(() => import("./pages/Candidature"));
const Recrutement = lazy(() => import("./pages/Recrutement"));
const AssisterCours = lazy(() => import("./pages/AssisterCours"));
const Actionnaires = lazy(() => import("./pages/Actionnaires"));
const HebergementRestauration = lazy(() => import("./pages/HebergementRestauration"));
const MentionsLegales = lazy(() => import("./pages/MentionsLegales"));
const PolitiqueConfidentialite = lazy(() => import("./pages/PolitiqueConfidentialite"));
const Cookies = lazy(() => import("./pages/Cookies"));
const Boursiers = lazy(() => import("./pages/Boursiers"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Galerie = lazy(() => import("./pages/Galerie"));
const EvenementInscription = lazy(() => import("./pages/EvenementInscription"));
const CoursParticuliersLanding = lazy(() => import("./pages/cours-particuliers/CoursParticuliersLanding"));
const CreditImpotAICI = lazy(() => import("./pages/cours-particuliers/CreditImpotAICI"));
const NotreAgrementSAP = lazy(() => import("./pages/cours-particuliers/NotreAgrementSAP"));
const DemandeDeDevis = lazy(() => import("./pages/cours-particuliers/DemandeDeDevis"));
const CGVCoursParticuliers = lazy(() => import("./pages/CGVCoursParticuliers"));
const AscensionApp = lazy(() => import("./AscensionApp"));

// Cache React Query : les données restent « fraîches » 5 minutes — on ne
// re-télécharge pas tout le CRM à chaque retour d'onglet ou remontage de page
// (c'était la cause des ~12 Mo rechargés en boucle et des « sauts » d'écran).
// Les mutations continuent d'invalider leurs requêtes → les actions de
// l'utilisatrice restent visibles immédiatement.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

// Ce composant est séparé pour pouvoir utiliser useMetaPixelPageView,
// qui doit être à l'intérieur de <BrowserRouter>.
const AppContent = () => {
  useMetaPixelPageView();

  return (
    <Layout>
      <Suspense fallback={<div className="min-h-screen" />}>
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
                                <Route path="/formations/prepa-scientifique/5-2" element={<Navigate to="/formations/prepa-scientifique/mp-52" replace />} />
                                <Route path="/formations/prepa-scientifique/cube" element={<Navigate to="/formations/prepa-scientifique/mp-52" replace />} />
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
        <Route path="/admin/certificats-scolarite" element={<AdminCertificatsScolarite />} />
        <Route path="/admin/gestion-classes" element={<AdminGestionClasses />} />
        <Route path="/admin/crm-talents" element={<AdminCRMTalents />} />
        <Route path="/admin/summer-camp" element={<AdminSummerCamp />} />
        <Route path="/admin/chatbot-conversations" element={<AdminChatbotConversations />} />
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
      </Suspense>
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
  if (isAscension) return (<Suspense fallback={<div className="min-h-screen" />}><AscensionApp /></Suspense>);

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
