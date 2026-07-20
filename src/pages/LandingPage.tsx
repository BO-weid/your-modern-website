import { useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import LandingHero from '@/components/landing/LandingHero';
import LandingSections from '@/components/landing/LandingSections';
import LandingPixelTracker from '@/components/landing/LandingPixelTracker';
import LandingBrochureForm from '@/components/landing/LandingBrochureForm';
import BrochureRequestForm from '@/components/BrochureRequestForm';
import { useLandingPageTracking } from '@/hooks/useLandingPageTracking';
import NotFound from './NotFound';

const LandingPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const trackedRef = useRef(false);

  const { data: page, isLoading, error } = useQuery({
    queryKey: ['landing-page', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('landing_pages')
        .select('*')
        .eq('slug', slug!)
        .eq('status', 'published')
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  // Hook de tracking Meta + Supabase — actif uniquement quand la page est chargée
  // programName utilise le titre de la page comme nom de programme,
  // avec un fallback sur le slug si le titre n'est pas encore disponible.
  const { onCtaClick, onLeadSubmit, onRegistrationComplete } = useLandingPageTracking({
    landingPageSlug: slug ?? '',
    programName: page?.title ?? page?.hero_title ?? slug ?? '',
  });

  // Set page title and meta
  useEffect(() => {
    if (page) {
      document.title = page.meta_title || page.hero_title || page.title || 'WeiD, prépa privée';
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && page.meta_description) {
        metaDesc.setAttribute('content', page.meta_description);
      }
    }
    return () => {
      document.title = 'WeiD - Établissement d\'enseignement supérieur privé';
    };
  }, [page]);

  // Tracking existant dans analytics_events — conservé tel quel
  useEffect(() => {
    if (page && !trackedRef.current) {
      trackedRef.current = true;
      supabase.from('analytics_events').insert({
        event_type: 'landing_page_view',
        page_path: `/lp/${slug}`,
        metadata: {
          slug,
          utm_source: searchParams.get('utm_source') || null,
          utm_medium: searchParams.get('utm_medium') || null,
          utm_campaign: searchParams.get('utm_campaign') || null,
        },
        referrer: document.referrer || null,
        user_agent: navigator.userAgent || null,
      }).then(() => {});
    }
  }, [page, slug, searchParams]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error || !page) {
    return <NotFound />;
  }

  const sections = Array.isArray(page.sections) ? page.sections : [];
  const heroImages = Array.isArray(page.hero_images) ? page.hero_images : [];
  const brochureHighlights = Array.isArray((page as any).brochure_highlights)
    ? ((page as any).brochure_highlights as string[])
    : undefined;
  const scarcityText = (page as any).scarcity_text ?? undefined;
  const programChoices = Array.isArray((page as any).program_choices)
    ? ((page as any).program_choices as Array<{ value: string; label: string; redirectTo?: string }>)
    : undefined;
  // School Talents uses the full qualification form (profil, classe,
  // artiste/sportif, discipline) instead of the light brochure form.
  const useRichForm = page.form_program === 'school-talents';

  return (
    <div className="min-h-screen bg-background">
      {/* Pixel Tracker — gère le pixel par page (conservé) */}
      <LandingPixelTracker
        metaPixelId={page.meta_pixel_id}
        googleAdsId={page.google_ads_id}
        customScripts={page.custom_scripts}
      />

      {/* Conditional Navbar */}
      {page.show_navbar && <Navbar />}

      <main className={page.show_navbar ? 'pt-[var(--navbar-height,72px)]' : ''}>
        {/* Hero Section */}
        <LandingHero
          title={page.hero_title || page.title}
          subtitle={page.hero_subtitle}
          heroImage={page.hero_image}
          heroImages={heroImages as Array<{ url: string; alt?: string }>}
          ctaText={page.hero_cta_text}
          program={page.form_program || 'school-talents'}
          formTitle={page.form_title}
          formSubtitle={page.form_subtitle}
          formSource={page.form_source}
          landingPageSlug={page.slug}
          metaPixelId={page.meta_pixel_id}
          googleAdsId={page.google_ads_id}
          googleAdsConversionLabel={page.google_ads_conversion_label}
          defaultUtmSource={page.default_utm_source}
          defaultUtmMedium={page.default_utm_medium}
          defaultUtmCampaign={page.default_utm_campaign}
          onCtaClick={onCtaClick}
          onLeadSubmit={onLeadSubmit}
          richForm={useRichForm}
          brochureHighlights={brochureHighlights}
          scarcityText={scarcityText}
          programChoices={programChoices}
        />

        {/* Dynamic Sections */}
        <LandingSections sections={sections} />

        {/* Bottom Form */}
        <section id="landing-form-bottom" className="py-16 md:py-24 bg-secondary/30">
          <div className="container mx-auto px-6 max-w-xl">
            {useRichForm ? (
              <BrochureRequestForm
                defaultProgram={page.form_program || 'school-talents'}
                landingPageSlug={page.slug}
              />
            ) : (
              <LandingBrochureForm
                program={page.form_program || 'school-talents'}
                formTitle={page.form_title}
                formSubtitle={page.form_subtitle}
                formSource={page.form_source}
                landingPageSlug={page.slug}
                ctaText={page.hero_cta_text}
                metaPixelId={page.meta_pixel_id}
                googleAdsId={page.google_ads_id}
                googleAdsConversionLabel={page.google_ads_conversion_label}
                defaultUtmSource={page.default_utm_source}
                defaultUtmMedium={page.default_utm_medium}
                defaultUtmCampaign={page.default_utm_campaign}
                onLeadSubmit={onLeadSubmit}
                brochureHighlights={brochureHighlights}
                scarcityText={scarcityText}
                programChoices={programChoices}
              />
            )}
          </div>
        </section>
      </main>

      {/* Conditional Footer */}
      {page.show_footer && <Footer />}
    </div>
  );
};

export default LandingPage;
