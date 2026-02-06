import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, CheckCircle, Download } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

const STORAGE_URL = 'https://wvzpjqdhsriwyhzizind.supabase.co/storage/v1/object/public/brochures';

const BROCHURE_FILES: Record<string, string> = {
  'prepa-ecg': 'brochure-prepa-ecg.pdf',
  'school-talents': 'Brochure_WeiD_School_Talents.pdf',
  'prepa-scientifique': 'brochure-prepa-scientifique.pdf',
  'programme-officiel-mpsi': 'programme-officiel-mpsi.pdf',
  'programme-officiel-ecg': 'programme-officiel-ecg.pdf',
  'comparatif-sportifs': 'comparatif-formations-sportifs.pdf',
};

interface LandingBrochureFormProps {
  program: string;
  formTitle?: string;
  formSubtitle?: string;
  formSource?: string;
  landingPageSlug: string;
  ctaText?: string;
  metaPixelId?: string | null;
  googleAdsId?: string | null;
  googleAdsConversionLabel?: string | null;
  defaultUtmSource?: string | null;
  defaultUtmMedium?: string | null;
  defaultUtmCampaign?: string | null;
  className?: string;
}

const LandingBrochureForm = ({
  program,
  formTitle = 'Recevoir la brochure',
  formSubtitle,
  formSource,
  landingPageSlug,
  ctaText = 'Télécharger la brochure',
  metaPixelId,
  googleAdsId,
  googleAdsConversionLabel,
  defaultUtmSource,
  defaultUtmMedium,
  defaultUtmCampaign,
  className,
}: LandingBrochureFormProps) => {
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const { toast } = useToast();

  // Get UTM params from URL or fallback to defaults
  const getUtmParams = () => ({
    utm_source: searchParams.get('utm_source') || defaultUtmSource || null,
    utm_medium: searchParams.get('utm_medium') || defaultUtmMedium || null,
    utm_campaign: searchParams.get('utm_campaign') || defaultUtmCampaign || null,
    utm_content: searchParams.get('utm_content') || null,
    fbclid: searchParams.get('fbclid') || null,
  });

  const fireConversionEvents = () => {
    // Meta Pixel conversion
    if (metaPixelId && typeof window.fbq === 'function') {
      window.fbq('trackSingle', metaPixelId, 'Lead');
    }
    // Also fire on global pixel if available
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Lead');
    }

    // Google Ads conversion
    if (googleAdsId && googleAdsConversionLabel && typeof (window as any).gtag === 'function') {
      (window as any).gtag('event', 'conversion', {
        send_to: `${googleAdsId}/${googleAdsConversionLabel}`,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      toast({
        title: 'Erreur',
        description: 'Veuillez remplir tous les champs obligatoires',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      const utmParams = getUtmParams();

      const { error } = await supabase.functions.invoke('send-brochure', {
        body: {
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          program,
          form_source: formSource || `landing_page_${landingPageSlug}`,
          landing_page_slug: landingPageSlug,
          ...utmParams,
        },
      });

      if (error) throw error;

      // Open brochure in new tab
      const filename = BROCHURE_FILES[program];
      if (filename) {
        window.open(`${STORAGE_URL}/${filename}`, '_blank');
      }

      // Fire conversion events
      fireConversionEvents();

      setIsSuccess(true);
      toast({
        title: 'Brochure envoyée !',
        description: 'Vous recevrez également la brochure par email.',
      });
    } catch (error: any) {
      console.error('Error sending brochure:', error);
      toast({
        title: 'Erreur',
        description: error.message || "Une erreur est survenue",
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className={`bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-8 text-center ${className}`}>
        <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="h-8 w-8 text-primary" />
        </div>
        <h3 className="text-xl font-serif font-semibold text-foreground mb-2">
          Brochure envoyée !
        </h3>
        <p className="text-muted-foreground">
          Consultez votre boîte mail pour accéder à la brochure.
        </p>
      </div>
    );
  }

  return (
    <div className={`bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 ${className}`} id="landing-form">
      {(formTitle || formSubtitle) && (
        <div className="mb-6">
          {formTitle && (
            <h3 className="text-xl font-serif font-semibold text-foreground mb-1">
              {formTitle}
            </h3>
          )}
          {formSubtitle && (
            <p className="text-sm text-muted-foreground">{formSubtitle}</p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="lp-firstName">Prénom *</Label>
            <Input
              id="lp-firstName"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              placeholder="Votre prénom"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lp-lastName">Nom *</Label>
            <Input
              id="lp-lastName"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              placeholder="Votre nom"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="lp-email">Email *</Label>
          <Input
            id="lp-email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="votre@email.com"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lp-phone">Téléphone *</Label>
          <Input
            id="lp-phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="06 12 34 56 78"
            required
          />
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Envoi en cours...
            </>
          ) : (
            <>
              <Download className="h-4 w-4 mr-2" />
              {ctaText}
            </>
          )}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          En soumettant ce formulaire, vous acceptez de recevoir des informations de WeiD.
        </p>
      </form>
    </div>
  );
};

export default LandingBrochureForm;
