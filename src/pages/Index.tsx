import { useDocumentHead } from '@/hooks/useDocumentHead';
import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { VideoSection } from '@/components/VideoSection';
import { AdmissionResults2026 } from '@/components/AdmissionResults2026';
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
  useDocumentHead({
    title: 'WeiD Education, prépa privée — Classes Préparatoires d\'Excellence à Paris',
    description: 'WeiD Education, établissement d\'enseignement supérieur privé : classes préparatoires aux grandes écoles (CPGE) à Paris. Prépa ECG, Prépa MPSI et programme School Talents pour sportifs de haut niveau.',
    canonicalUrl: 'https://weid.education/',
  });

  const breadcrumbSchema = useMemo(() => {
    return generateBreadcrumbSchema([
      { name: 'Accueil', url: 'https://weid.education' }
    ]);
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <SchemaJsonLd schema={organizationSchema} />
      <SchemaJsonLd schema={websiteSchema} />
      <SchemaJsonLd schema={breadcrumbSchema} />
      <Navbar />
      <HeroSection />
      <AdmissionResults2026 />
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
