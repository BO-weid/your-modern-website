import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import LandingPixelTracker from '@/components/landing/LandingPixelTracker';
import { CheckCircle, Download, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import NotFound from './NotFound';

const STORAGE_URL = '/brochures';

const getBrochureUrl = (filename: string) => {
  const url = `${STORAGE_URL}/${encodeURIComponent(filename)}`;
  const token = new URLSearchParams(window.location.search).get('__lovable_token');
  return token ? `${url}?__lovable_token=${encodeURIComponent(token)}` : url;
};

const BROCHURE_FILES: Record<string, string> = {
  'prepa-ecg': 'brochure-prepa-ecg.pdf',
  'school-talents': 'Brochure_WeiD_School_Talents.pdf',
  'prepa-scientifique': 'brochure-prepa-scientifique.pdf',
  'programme-officiel-mpsi': 'programme-officiel-mpsi.pdf',
  'programme-officiel-ecg': 'programme-officiel-ecg.pdf',
  'comparatif-sportifs': 'comparatif-formations-sportifs.pdf',
  'summer-camp': 'PLAQUETTE_SUMMERCAMP_WEID.pdf',
};

const LandingPageThankYou = () => {
  const { slug } = useParams<{ slug: string }>();

  const { data: page, isLoading, error } = useQuery({
    queryKey: ['landing-page-thankyou', slug],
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

  // Fire conversion events on mount
  useEffect(() => {
    if (!page) return;

    // Meta Pixel Lead event
    if (page.meta_pixel_id && typeof window.fbq === 'function') {
      window.fbq('trackSingle', page.meta_pixel_id, 'Lead');
    }
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Lead');
    }

    // Google Ads conversion
    if (page.google_ads_id && page.google_ads_conversion_label && typeof (window as any).gtag === 'function') {
      (window as any).gtag('event', 'conversion', {
        send_to: `${page.google_ads_id}/${page.google_ads_conversion_label}`,
      });
    }
  }, [page]);

  // Set page title
  useEffect(() => {
    if (page) {
      document.title = `Merci ! - ${page.hero_title || page.title || 'WeiD'}`;
    }
    return () => {
      document.title = "WeiD - Établissement d'enseignement supérieur";
    };
  }, [page]);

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

  const brochureFile = BROCHURE_FILES[page.form_program || ''];
  const brochureUrl = brochureFile ? getBrochureUrl(brochureFile) : null;

  return (
    <div className="min-h-screen bg-background">
      <LandingPixelTracker
        metaPixelId={page.meta_pixel_id}
        googleAdsId={page.google_ads_id}
        customScripts={page.custom_scripts}
      />

      <main className="flex items-center justify-center min-h-screen px-4">
        <div className="max-w-lg w-full text-center space-y-6">
          <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="h-10 w-10 text-primary" />
          </div>

          <h1 className="text-3xl font-serif font-bold text-foreground">
            Merci pour votre demande !
          </h1>

          <p className="text-lg text-muted-foreground">
            Vous recevrez la brochure par email dans quelques instants.
            Vous pouvez également la télécharger directement ci-dessous.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
            {brochureUrl && (
              <Button size="lg" asChild>
                <a href={brochureUrl} target="_blank" rel="noopener noreferrer">
                  <Download className="h-4 w-4 mr-2" />
                  Télécharger la brochure
                </a>
              </Button>
            )}
            <Button variant="outline" size="lg" asChild>
              <Link to={`/lp/${slug}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LandingPageThankYou;
