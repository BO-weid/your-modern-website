import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, ChevronRight, CheckCircle2 } from 'lucide-react';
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
  /** Affiche un teaser du contenu de la brochure au-dessus du formulaire.
   *  Valeur par défaut : liste générique adaptée à toutes les formations WeiD.
   *  Passez un tableau vide [] pour masquer cette section. */
  brochureHighlights?: string[];
  /** Texte de rareté affiché sous le bouton principal.
   *  Passez une chaîne vide '' pour masquer. */
  scarcityText?: string;
}

const DEFAULT_HIGHLIGHTS = [
  'Programme détaillé et emploi du temps type',
  'Profil et parcours de chaque professeur',
  'Méthode pédagogique et suivi individuel',
  "Processus d'admission et critères de sélection",
];

const LandingBrochureForm = ({
  program,
  formTitle = 'Recevoir le programme complet',
  formSubtitle,
  formSource,
  landingPageSlug,
  ctaText = 'Recevoir le programme →',
  metaPixelId,
  googleAdsId,
  googleAdsConversionLabel,
  defaultUtmSource,
  defaultUtmMedium,
  defaultUtmCampaign,
  className,
  onLeadSubmit,
  brochureHighlights = DEFAULT_HIGHLIGHTS,
  scarcityText = 'Places limitées — effectifs volontairement réduits',
}: LandingBrochureFormProps) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  // CRO : seulement 2 champs visibles (prénom + email).
  // lastName et phone sont envoyés vides à l'edge function pour
  // préserver la signature de l'API sans briser les workflows existants.
  const [formData, setFormData] = useState({
    firstName: '',
    email: '',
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

    // Validation : uniquement les 2 champs visibles
    if (!formData.firstName || !formData.email) {
      toast({
        title: 'Erreur',
        description: 'Veuillez renseigner votre prénom et votre email.',
        variant: 'destructive',
      });
      return;
    }

    // Validation email basique
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: 'Email invalide',
        description: 'Veuillez entrer une adresse email valide.',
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
          last_name: '',   // champ retiré du formulaire — envoyé vide pour compatibilité API
          email: formData.email,
          phone: '',       // champ retiré du formulaire — envoyé vide pour compatibilité API
          program,
          form_source: formSource || `landing_page_${landingPageSlug}`,
          landing_page_slug: landingPageSlug,
          ...utmParams,
        },
      });

      if (error) throw error;

      if (onLeadSubmit) {
        onLeadSubmit();
      }

      navigate(`/lp/${landingPageSlug}/merci`);
    } catch (error: any) {
      console.error('Error sending brochure:', error);
      toast({
        title: 'Erreur',
        description: error.message || 'Une erreur est survenue.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 ${className ?? ''}`}>

      {/* Titre et sous-titre du formulaire */}
      {(formTitle || formSubtitle) && (
        <div className="mb-5">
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

      {/* ── Teaser contenu brochure ─────────────────────────────────────── */}
      {brochureHighlights.length > 0 && (
        <div className="mb-5 p-4 bg-muted/40 rounded-xl border border-border">
          <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-2.5">
            Ce que vous recevrez
          </p>
          <ul className="space-y-1.5">
            {brochureHighlights.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary flex-shrink-0 mt-px" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── Formulaire 2 champs ─────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="lp-firstName">Prénom *</Label>
          <Input
            id="lp-firstName"
            value={formData.firstName}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            placeholder="Votre prénom"
            autoComplete="given-name"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lp-email">Email *</Label>
          <Input
            id="lp-email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="votre@email.com"
            autoComplete="email"
            required
          />
        </div>

        {/* CTA principal */}
        <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Envoi en cours...
            </>
          ) : (
            <>
              <ChevronRight className="h-4 w-4 mr-1" />
              {ctaText}
            </>
          )}
        </Button>

        {/* ── Urgence / rareté ───────────────────────────────────────────── */}
        {scarcityText && (
          <p className="text-xs text-center font-medium text-primary">
            {scarcityText}
          </p>
        )}

        {/* Mentions légales */}
        <p className="text-xs text-muted-foreground text-center">
          En soumettant ce formulaire, vous acceptez de recevoir des informations de WeiD.{' '}
          <a href="/politique-confidentialite" className="underline hover:text-foreground transition-colors">
            Politique de confidentialité
          </a>
        </p>
      </form>

      {/* ── CTA secondaire — JPO ────────────────────────────────────────── */}
      <div className="mt-5 pt-4 border-t border-border text-center">
        <p className="text-xs text-muted-foreground mb-1.5">
          Vous préférez découvrir WeiD en personne ?
        </p>
        <a
          href="/portes-ouvertes"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline transition-colors"
        >
          Voir les prochaines Journées Portes Ouvertes
          <ChevronRight className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
};

export default LandingBrochureForm;
