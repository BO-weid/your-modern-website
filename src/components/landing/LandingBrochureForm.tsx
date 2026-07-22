import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronRight, CheckCircle2, ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { STUDENT_LEVEL_OPTIONS } from '@/lib/studentLevelOptions';
import { schoolYearLabel } from '@/lib/niveauActuel';
import { getUtmParams as getPersistedUtmParams } from '@/hooks/useMetaPixel';

interface LandingBrochureFormProps {
  program: string;
  formTitle?: string | null;
  formSubtitle?: string | null;
  formSource?: string | null;
  landingPageSlug: string;
  ctaText?: string | null;
  metaPixelId?: string | null;
  googleAdsId?: string | null;
  googleAdsConversionLabel?: string | null;
  defaultUtmSource?: string | null;
  defaultUtmMedium?: string | null;
  defaultUtmCampaign?: string | null;
  onLeadSubmit?: (extra?: any) => void;
  brochureHighlights?: string[];
  scarcityText?: string;
  programChoices?: Array<{ value: string; label: string; redirectTo?: string }>;
}

const DEFAULT_HIGHLIGHTS = [
  'Programme détaillé MPSI/PCSI et emploi du temps type',
  'Profil et parcours de chaque professeur',
  'Méthode pédagogique WeiD et suivi individuel',
  'Critères de sélection et processus d\'admission',
];

const DEFAULT_SCARCITY = 'Places limitées — effectifs volontairement réduits à 28 étudiants';

const LandingBrochureForm = ({
  program,
  formTitle,
  formSubtitle,
  formSource,
  landingPageSlug,
  ctaText,
  metaPixelId,
  googleAdsId,
  googleAdsConversionLabel,
  defaultUtmSource,
  defaultUtmMedium,
  defaultUtmCampaign,
  onLeadSubmit,
  brochureHighlights,
  scarcityText,
  programChoices,
}: LandingBrochureFormProps) => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(
    programChoices && programChoices.length > 0 ? null : null
  );
  const [formData, setFormData] = useState({
    firstName: '',
    email: '',
    lastName: '',
    phone: '',
    studentLevel: '',
  });

  const activeChoice = programChoices?.find((c) => c.value === selectedChoice) || null;
  const effectiveProgram = activeChoice?.value || program;

  const highlights = brochureHighlights || DEFAULT_HIGHLIGHTS;
  const urgencyText = scarcityText ?? DEFAULT_SCARCITY;
  const label = ctaText || 'Recevoir le programme →';

  const getUtmParams = () => {
    const params = new URLSearchParams(window.location.search);
    // Les UTM ne sont présents que sur l'URL d'arrivée : si l'internaute a
    // navigué depuis, on retombe sur ceux persistés en sessionStorage.
    const persisted = getPersistedUtmParams();
    return {
      utm_source: params.get('utm_source') || persisted.utm_source || defaultUtmSource || null,
      utm_medium: params.get('utm_medium') || persisted.utm_medium || defaultUtmMedium || null,
      utm_campaign: params.get('utm_campaign') || persisted.utm_campaign || defaultUtmCampaign || null,
      utm_content: params.get('utm_content') || persisted.utm_content || null,
      fbclid: params.get('fbclid') || null,
    };
  };

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (programChoices && programChoices.length > 0 && !selectedChoice) {
      toast({ title: 'Choix requis', description: 'Veuillez sélectionner une filière.', variant: 'destructive' });
      return;
    }
    if (!formData.firstName.trim() || !formData.email.trim()) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({ title: 'Email invalide', description: 'Veuillez entrer une adresse email valide.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      const utm = getUtmParams();
      // Save partial lead immediately
      const { data: existingContact } = await supabase
        .from('contacts')
        .select('id')
        .eq('email', formData.email.toLowerCase().trim())
        .single();

      let contactId: string;

      if (existingContact) {
        contactId = existingContact.id;
        await supabase.from('contacts').update({
          first_name: formData.firstName.trim(),
          utm_source: utm.utm_source || undefined,
          utm_medium: utm.utm_medium || undefined,
          utm_campaign: utm.utm_campaign || undefined,
          utm_content: utm.utm_content || undefined,
          fbclid: utm.fbclid || undefined,
        }).eq('id', contactId);
      } else {
        const { data: newContact } = await supabase.from('contacts').insert({
          first_name: formData.firstName.trim(),
          last_name: '',
          email: formData.email.toLowerCase().trim(),
          source: 'brochure',
          status: 'new',
          utm_source: utm.utm_source || null,
          utm_medium: utm.utm_medium || null,
          utm_campaign: utm.utm_campaign || null,
          utm_content: utm.utm_content || null,
          fbclid: utm.fbclid || null,
          first_interaction_at: new Date().toISOString(),
        }).select('id').single();
        contactId = newContact?.id || '';
      }

      // Create partial interaction
      if (contactId) {
        await supabase.from('interactions').insert({
          contact_id: contactId,
          interaction_type: 'brochure',
          program: effectiveProgram,
          form_source: formSource || `landing_page_${landingPageSlug}`,
          utm_source: utm.utm_source || null,
          utm_medium: utm.utm_medium || null,
          utm_campaign: utm.utm_campaign || null,
          utm_content: utm.utm_content || null,
          fbclid: utm.fbclid || null,
          // submitted_at is null = partial
        });
      }

      setStep(2);
    } catch (err) {
      console.error('Error saving partial lead:', err);
      // Still advance to step 2 even if save fails
      setStep(2);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.lastName.trim() || !formData.phone.trim()) return;
    if (!formData.studentLevel) {
      toast({ title: 'Niveau requis', description: "Indiquez le niveau d'études de l'élève.", variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      const utm = getUtmParams();

      const { error } = await supabase.functions.invoke('send-brochure', {
        body: {
          first_name: formData.firstName.trim(),
          last_name: formData.lastName.trim(),
          email: formData.email.toLowerCase().trim(),
          phone: formData.phone.trim(),
          program: effectiveProgram,
          // Niveau déclaré → interactions.student_level ET contacts.classe (badge CRM).
          student_level: formData.studentLevel,
          classe: formData.studentLevel,
          form_source: formSource || `landing_page_${landingPageSlug}`,
          landing_page_slug: landingPageSlug,
          utm_source: utm.utm_source,
          utm_medium: utm.utm_medium,
          utm_campaign: utm.utm_campaign,
          utm_content: utm.utm_content,
          fbclid: utm.fbclid,
        },
      });

      if (error) throw error;

      if (onLeadSubmit) onLeadSubmit();
      const dest = activeChoice?.redirectTo || `/lp/${landingPageSlug}/merci`;
      if (/^https?:\/\//i.test(dest)) {
        window.location.href = dest;
      } else {
        navigate(dest);
      }
    } catch (error: any) {
      console.error('Error sending brochure:', error);
      // Fallback: redirect anyway since partial lead was already saved
      if (formData.email) {
        if (onLeadSubmit) onLeadSubmit();
        const dest = activeChoice?.redirectTo || `/lp/${landingPageSlug}/merci`;
        if (/^https?:\/\//i.test(dest)) {
          window.location.href = dest;
        } else {
          navigate(dest);
        }
      } else {
        toast({
          title: 'Erreur',
          description: "Une erreur est survenue. Veuillez réessayer ou nous contacter directement.",
          variant: 'destructive',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-xl">
      {/* Progress indicator */}
      <div className="flex items-center gap-3 mb-6">
        <div className={`w-2 h-2 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-muted'}`} />
        <div className={`flex-1 h-0.5 ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
        <div className={`w-2 h-2 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
        <span className="text-xs text-muted-foreground ml-2">Étape {step} sur 2</span>
      </div>

      {/* Title */}
      <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-1">
        {step === 1 ? (formTitle || '28 places — Recevoir le programme') : 'Dernière étape — où vous envoyer le programme\u00A0?'}
      </h3>
      <p className="text-sm text-muted-foreground mb-6">
        {step === 1
          ? (formSubtitle || 'Découvrez la méthode, les profs et les filières MP, PC et PSI (dès 2028)')
          : 'Ces informations nous permettent de vous contacter si vous avez des questions.'}
      </p>

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 0 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Program choice selector */}
            {programChoices && programChoices.length > 0 && (
              <div className="mb-6">
                <p className="text-xs uppercase tracking-wide font-semibold text-muted-foreground mb-3">
                  Quelle filière vous intéresse&nbsp;?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {programChoices.map((choice) => {
                    const isActive = selectedChoice === choice.value;
                    return (
                      <button
                        key={choice.value}
                        type="button"
                        onClick={() => setSelectedChoice(choice.value)}
                        className={`text-sm rounded-lg border px-3 py-2 text-left transition-colors ${
                          isActive
                            ? 'border-primary bg-primary/10 text-foreground font-medium'
                            : 'border-border bg-background hover:border-primary/50'
                        }`}
                      >
                        {choice.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Highlights block */}
            <div className="bg-muted/40 border border-border rounded-xl p-4 mb-6">
              <p className="text-xs uppercase tracking-wide font-semibold text-muted-foreground mb-3">
                Ce que vous recevrez
              </p>
              <ul className="space-y-2">
                {highlights.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <form onSubmit={handleStep1} className="space-y-4">
              <div>
                <Label htmlFor="lp-firstName" className="text-sm font-medium">Prénom</Label>
                <Input
                  id="lp-firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  placeholder="Votre prénom"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="lp-email" className="text-sm font-medium">Email</Label>
                <Input
                  id="lp-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="votre@email.com"
                  required
                  className="mt-1"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full rounded-full text-base"
                disabled={isLoading}
              >
                {isLoading ? 'Chargement…' : 'Continuer'}
                {!isLoading && <ChevronRight className="w-4 h-4 ml-1" />}
              </Button>
            </form>

            {/* Scarcity text */}
            {urgencyText && (
              <p className="text-xs text-center text-muted-foreground mt-3 italic">
                {urgencyText}
              </p>
            )}

            {/* JPO CTA */}
            <div className="mt-6 pt-4 border-t border-border text-center">
              <p className="text-xs text-muted-foreground mb-2">
                Vous préférez découvrir WeiD en personne ?
              </p>
              <a
                href="/portes-ouvertes"
                className="text-sm text-primary font-medium hover:underline"
              >
                Voir les prochaines Journées Portes Ouvertes
              </a>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="lp-lastName" className="text-sm font-medium">Nom</Label>
                <Input
                  id="lp-lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                  placeholder="Votre nom"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="lp-phone" className="text-sm font-medium">Téléphone</Label>
                <Input
                  id="lp-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="06 12 34 56 78"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="lp-level" className="text-sm font-medium">Niveau d'études de l'élève en {schoolYearLabel()}</Label>
                <Select
                  value={formData.studentLevel}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, studentLevel: value }))}
                >
                  <SelectTrigger id="lp-level" className="mt-1">
                    <SelectValue placeholder="Sélectionnez le niveau" />
                  </SelectTrigger>
                  <SelectContent>
                    {STUDENT_LEVEL_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full rounded-full text-base"
                disabled={isLoading}
              >
                {isLoading ? 'Envoi en cours…' : label}
                {!isLoading && <ChevronRight className="w-4 h-4 ml-1" />}
              </Button>
            </form>

            {/* Scarcity text */}
            {urgencyText && (
              <p className="text-xs text-center text-muted-foreground mt-3 italic">
                {urgencyText}
              </p>
            )}

            {/* Back link */}
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mt-4 mx-auto transition-colors"
            >
              <ArrowLeft className="w-3 h-3" />
              Modifier mon email
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legal */}
      <p className="text-[10px] text-muted-foreground mt-5 leading-relaxed text-center">
        En soumettant ce formulaire, vous acceptez de recevoir des informations de WeiD.{' '}
        <a href="/politique-confidentialite" className="underline hover:text-foreground">
          Politique de confidentialité
        </a>
      </p>
    </div>
  );
};

export default LandingBrochureForm;
