import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ScrollToTop } from "@/components/ScrollToTop";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import PrepaECG from "./pages/formations/PrepaECG";
import PrepaECGResultats from "./pages/formations/PrepaECGResultats";
import PrepaECGProfesseurs from "./pages/formations/PrepaECGProfesseurs";
import PrepaECGCube from "./pages/formations/PrepaECGCube";
import PrepaECGMajeures from "./pages/formations/PrepaECGMajeures";
import PrepaMPSI from "./pages/formations/PrepaMPSI";
import PrepaMPSIProfesseurs from "./pages/formations/PrepaMPSIProfesseurs";
import SchoolTalents from "./pages/formations/SchoolTalents";
import SchoolTalentsProfesseurs from "./pages/formations/SchoolTalentsProfesseurs";
import Blog from "./pages/Blog";
import Contact from "./pages/Contact";
import NotreHistoire from "./pages/NotreHistoire";
import Temoignages from "./pages/Temoignages";
import StagesIndex from "./pages/stages/StagesIndex";
import StagePreRentree from "./pages/stages/StagePreRentree";
import StageMathsAppliquees from "./pages/stages/StageMathsAppliquees";
import StageAscension from "./pages/stages/StageAscension";
import StageSuiviAnnuel from "./pages/stages/StageSuiviAnnuel";
import StageSummerSchool from "./pages/stages/StageSummerSchool";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/formations/prepa-ecg" element={<PrepaECG />} />
          <Route path="/formations/prepa-ecg/resultats" element={<PrepaECGResultats />} />
          <Route path="/formations/prepa-ecg/professeurs" element={<PrepaECGProfesseurs />} />
          <Route path="/formations/prepa-ecg/cube" element={<PrepaECGCube />} />
          <Route path="/formations/prepa-ecg/majeures" element={<PrepaECGMajeures />} />
          <Route path="/formations/prepa-ecg/stages" element={<StagesIndex />} />
          <Route path="/formations/prepa-ecg/stages/pre-rentree" element={<StagePreRentree />} />
          <Route path="/formations/prepa-ecg/stages/maths-appliquees-2a" element={<StageMathsAppliquees />} />
          <Route path="/formations/prepa-ecg/stages/weid-ascension" element={<StageAscension />} />
          <Route path="/formations/prepa-ecg/stages/suivi-annuel" element={<StageSuiviAnnuel />} />
          <Route path="/formations/prepa-ecg/stages/summer-school" element={<StageSummerSchool />} />
          <Route path="/formations/prepa-mpsi" element={<PrepaMPSI />} />
          <Route path="/formations/prepa-mpsi/equipe" element={<PrepaMPSIProfesseurs />} />
          <Route path="/formations/prepa-mpsi/*" element={<PrepaMPSI />} />
          <Route path="/formations/school-talents" element={<SchoolTalents />} />
          <Route path="/formations/school-talents/equipe" element={<SchoolTalentsProfesseurs />} />
          <Route path="/formations/school-talents/*" element={<SchoolTalents />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/*" element={<Blog />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/notre-histoire" element={<NotreHistoire />} />
          <Route path="/temoignages" element={<Temoignages />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
