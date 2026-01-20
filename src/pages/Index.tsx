import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { VideoSection } from '@/components/VideoSection';
import { AboutSection } from '@/components/AboutSection';
import { FormationsSection } from '@/components/FormationsSection';
import { PhotoGallerySection } from '@/components/PhotoGallerySection';
import { StatsSection } from '@/components/StatsSection';
import { RaisonsEtreSection } from '@/components/RaisonsEtreSection';
import { TestimonialsSection } from '@/components/TestimonialsSection';
import { ActualitesSection } from '@/components/ActualitesSection';
import { BrochuresSection } from '@/components/BrochuresSection';
import { PartnersMarquee } from '@/components/PartnersMarquee';
import { CTASection } from '@/components/CTASection';
import { Footer } from '@/components/Footer';

const Index = () => {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <AboutSection />
      <VideoSection />
      <FormationsSection />
      <StatsSection />
      <PhotoGallerySection />
      <RaisonsEtreSection />
      <TestimonialsSection />
      <ActualitesSection />
      <BrochuresSection />
      <PartnersMarquee />
      <CTASection />
      <Footer />
    </main>
  );
};

export default Index;
