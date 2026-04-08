import { useDocumentHead } from '@/hooks/useDocumentHead';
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
import SchemaJsonLd from '@/components/SchemaJsonLd';
import { organizationSchema, websiteSchema, generateBreadcrumbSchema } from '@/lib/schemas';
import { useMemo } from 'react';

const Index = () => {
  const breadcrumbSchema = useMemo(() => {
    return generateBreadcrumbSchema([
      {
  useDocumentHead({
    title: 'WeiD Education \u2014 Classes Pr\u00e9paratoires d\'Excellence \u00e0 Paris',
    description: 'WeiD Education : classes pr\u00e9paratoires aux grandes \u00e9coles (CPGE) \u00e0 Paris. Pr\u00e9pa ECG, Pr\u00e9pa MPSI et programme School Talents pour sportifs de haut niveau.',
    canonicalUrl: 'https://weid.education/',
  });
 name: 'Accueil', url: 'https://weid.education' }
    ]);
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <SchemaJsonLd schema={organizationSchema} />
      <SchemaJsonLd schema={websiteSchema} />
      <SchemaJsonLd schema={breadcrumbSchema} />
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
