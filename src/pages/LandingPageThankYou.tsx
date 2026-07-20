import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import LandingPixelTracker from '@/components/landing/LandingPixelTracker';
import { CheckCircle, Download, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getSessionId, getUtmParams } from '@/hooks/useMetaPixel';
import NotFound from './NotFound';

// ✅ URL Supabase Storage — bucket "brochures" (public)
// On construit l'URL depuis la variable d'env déjà présente dans le projet.
const SUPABASE_STORAGE_URL = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/brochures`;

// Correspondance program → nom de fichier dans le bucket Supabase Storage
const BROCHURE_FILES: Record<string, string> = {
  'prepa-ecg': 'brochure-prepa-ecg.pdf',
  'school-talents': 'Brochure_WeiD_School_Talents.pdf',
  'prepa-scientifique': 'brochure-prepa-scientifiq.pdf',
  'programme-officiel-mpsi': 'programme-officiel-mpsi.pdf',
  'programme-officiel-pcsi': 'programme-officiel-pcsi.pdf',
  'programme-officiel-ecg': 'programme-officiel-ecg.pdf',
  'comparatif-sportifs': 'comparatif-formations-sp.pdf',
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

  useEffect(() => {
    if (!page) return;

    const fbq = (window as any).fbq;
    const sessionId = getSessionId();
    const utmParams = getUtmParams();

    // ── Meta Pixel ───────────────────────────────────────────
    // Le Lead a déjà été envoyé depuis LandingBrochureForm via onLeadSubmit.
    // On ne re-fire PAS fbq('track', 'Lead') ici pour éviter le doublon.
    // On fire uniquement sur le pixel spécifique à la LP s'il est différent
    // du pixel global pour les LP avec leur propre pixel dédié.
    if (
      typeof fbq === 'function' &&
      page.meta_pixel_id &&
      page.meta_pixel_id !== '1316145582781993'
    ) {
      fbq('trackSingle', page.meta_pixel_id, 'Lead', {
        content_name: page.title || page.hero_title || slug,
        content_category: page.form_program === 'school-talents' ? 'School Talents' : 'Programme prépa',
        content_ids: [slug],
      });
    }

    // ── Google Ads conversion ────────────────────────────────
    const gtag = (window as any).gtag;
    if (
      page.google_ads_id &&
      page.google_ads_conversion_label &&
      typeof gtag === 'function'
    ) {
      gtag('event', 'conversion', {
        send_to: `${page.google_ads_id}/${page.google_ads_conversion_label}`,
      });
    }

    // ── Supabase : double sécurité ───────────────────────────
    supabase.from('lp_conversions').insert({
      session_id: sessionId,
      landing_page_slug: slug ?? '',
      program_name: page.title || page.hero_title || (slug ?? ''),
      conversion_type: 'lead',
      value: 0,
      utm_source: utmParams.utm_source,
      utm_campaign: utmParams.utm_campaign,
      utm_adset: utmParams.utm_adset,
    }).then(() => {});

  }, [page, slug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (page) {
      document.title = `Merci ! - ${page.hero_title || page.title || 'WeiD, prépa privée'}`;
    }
    return () => {
      document.title = "WeiD - Établissement d'enseignement supérieur privé";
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
  // ✅ URL complète vers Supabase Storage
  const brochureUrl = brochureFile ? `${SUPABASE_STORAGE_URL}/${brochureFile}` : null;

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
