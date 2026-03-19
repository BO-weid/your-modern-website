import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Download } from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';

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
  onLeadSubmit?: () => void;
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
  onLeadSubmit,
}: LandingBrochureFormProps) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const { toast } = useToast();

  const getUtmParams = () => ({
    utm_source: searchParams.get('utm_source') || defaultUtmSource || null,
    utm_medium: searchParams.get('utm_medium') || defaultUtmMedium || null,
    utm_campaign: searchParams.get('utm_campaign') || defaultUtmCampaign || null,
    utm_content: searchParams.get('utm_content') || null,
    fbclid: searchParams.get('fbclid') || null,
  });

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

      // Déclenche l'événement Lead dans Meta + enregistre la conversion dans Supabase
      if (onLeadSubmit) {
        onLeadSubmit();
      }

      // Redirect vers la page de remerciement
      navigate(`/lp/${landingPageSlug}/merci`);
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

  return (
    <div className={`bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 ${className}`}>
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
