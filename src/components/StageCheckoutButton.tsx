import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Loader2, CreditCard, Tag, X } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { trackInitiateCheckout, trackLead, getUtmParams } from '@/hooks/useMetaPixel';
import type { Tables } from '@/integrations/supabase/types';

type PricingType = 'member' | 'external';
type PaymentPlan = 'full' | 'deposit';

export interface AppliedPromo {
  code: string;
  discount_percent: number | null;
  discount_amount_cents: number | null;
  stage_slug: string | null;
  partner_name: string | null;
}

/** Remise en centimes pour un prix donné (pourcentage ou montant fixe). */
export const promoDiscountForPrice = (promo: AppliedPromo, priceCents: number) =>
  promo.discount_amount_cents != null
    ? Math.min(promo.discount_amount_cents, priceCents)
    : Math.round(priceCents * ((promo.discount_percent ?? 0) / 100));

// Nombre de jours avant le stage où le solde est prélevé
const BALANCE_DUE_DAYS_BEFORE_START = 30;
// Marge de sécurité : on ne propose le plan 2x que si la date d'échéance
// du solde est encore dans le futur avec cette marge minimum (en jours).
const DEPOSIT_MIN_DAYS_AHEAD = 30;

interface StageCheckoutButtonProps {
  stage: Tables<'stages'>;
  variant?: 'default' | 'outline';
  /** Permet de forcer le libellé du bouton principal. */
  label?: string;
  /** Code promo déjà validé en amont (ex. lien interne ?code=WEID100), pré-appliqué. */
  initialPromo?: AppliedPromo | null;
}

const formatEuros = (cents: number) =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(cents / 100);

const formatEurosPrecise = (cents: number) =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);

const formatDateFR = (iso: string | Date) => {
  const d = typeof iso === 'string' ? new Date(iso + (iso.length <= 10 ? 'T00:00:00Z' : '')) : iso;
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
};

export const StageCheckoutButton = ({ stage, variant = 'default', label, initialPromo }: StageCheckoutButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pricingType, setPricingType] = useState<PricingType>('external');
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan>('full');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(initialPromo ?? null);
  const [isCheckingPromo, setIsCheckingPromo] = useState(false);

  // Le promo issu du lien (?code=...) est validé de façon asynchrone par la
  // page parente : on le synchronise quand il arrive après le premier rendu.
  useEffect(() => {
    if (initialPromo) setAppliedPromo(initialPromo);
  }, [initialPromo]);

  // ── Meta Pixel: InitiateCheckout à l'ouverture du dialog ─────────
  const handleDialogOpen = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      trackInitiateCheckout({
        programName: stage.title ?? 'Stage',
        landingPageSlug: stage.slug ?? 'stage',
        value: (stage.price_cents ?? 0) / 100,
        currency: 'EUR',
        buttonLabel: label ?? "S'inscrire",
      });
    }
  };

  const hasDualPricing = stage.price_cents_member != null && stage.price_cents != null;
  const memberPrice = stage.price_cents_member;
  const externalPrice = stage.price_cents;

  // Prix affiché dans le bouton principal (hors dialog)
  const buttonPriceDisplay = (() => {
    if (hasDualPricing && memberPrice && externalPrice) {
      return `À partir de ${formatEuros(memberPrice)}`;
    }
    if (stage.price_display) return stage.price_display;
    if (externalPrice) return formatEuros(externalPrice);
    return '';
  })();

  // Prix appliqué à la transaction selon le choix
  const appliedPriceCents = hasDualPricing
    ? (pricingType === 'member' ? memberPrice : externalPrice)
    : externalPrice;

  // Remise du code promo (le montant définitif est recalculé côté serveur)
  const promoDiscountCents = appliedPromo && appliedPriceCents != null
    ? promoDiscountForPrice(appliedPromo, appliedPriceCents)
    : 0;
  const finalPriceCents = appliedPriceCents != null
    ? appliedPriceCents - promoDiscountCents
    : null;

  const handleApplyPromo = async () => {
    const code = promoInput.trim();
    if (!code) return;

    setIsCheckingPromo(true);
    try {
      const { data, error } = await supabase.rpc('validate_promo_code', {
        p_code: code,
        p_stage_slug: stage.slug ?? undefined,
      });
      if (error) throw error;

      const promo = data?.[0];
      if (!promo) {
        toast.error('Code promo invalide, expiré ou non valable pour ce stage');
        return;
      }
      setAppliedPromo(promo);
      toast.success(
        `Code ${promo.code} appliqué : ${promo.discount_amount_cents != null
          ? `-${formatEurosPrecise(promo.discount_amount_cents)}`
          : `-${promo.discount_percent}%`}`
      );
    } catch (error) {
      console.error('Promo code validation error:', error);
      toast.error('Impossible de vérifier le code promo. Veuillez réessayer.');
    } finally {
      setIsCheckingPromo(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput('');
  };

  // ── Disponibilité du plan "Paiement en 2 fois" ───────────────────────────
  const depositInfo = useMemo(() => {
    if (!stage.start_date) return { available: false as const };

    const start = new Date(stage.start_date + 'T00:00:00Z');
    const balanceDue = new Date(start);
    balanceDue.setUTCDate(balanceDue.getUTCDate() - BALANCE_DUE_DAYS_BEFORE_START);

    const now = new Date();
    const msAhead = balanceDue.getTime() - now.getTime();
    const daysAhead = msAhead / (1000 * 60 * 60 * 24);
    if (daysAhead < DEPOSIT_MIN_DAYS_AHEAD) return { available: false as const };

    if (finalPriceCents == null) return { available: false as const };
    const deposit = Math.round(finalPriceCents * 0.3);
    const balance = finalPriceCents - deposit;
    return {
      available: true as const,
      depositCents: deposit,
      balanceCents: balance,
      balanceDueDate: balanceDue,
      startDate: start,
    };
  }, [stage.start_date, finalPriceCents]);

  // Si le plan deposit devient indisponible (ex. changement de tarif), on retombe sur full
  const effectivePaymentPlan: PaymentPlan = depositInfo.available ? paymentPlan : 'full';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.firstName || !formData.lastName || !formData.email) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('create-stage-checkout', {
        body: {
          stageId: stage.id,
          pricingType: hasDualPricing ? pricingType : undefined,
          paymentPlan: effectivePaymentPlan,
          promoCode: appliedPromo?.code,
          contactInfo: {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phone: formData.phone,
          },
          successUrl: `${window.location.origin}/formations/prepa-ecg/stages/confirmation`,
          cancelUrl: `${window.location.origin}/formations/prepa-ecg/stages/${stage.slug}?payment=cancelled`,
        },
      });

      if (error) throw error;

      if (data?.url) {
        // ── Meta Pixel: Lead (Inscription) — formulaire checkout soumis ──
        const utm = getUtmParams();
        trackLead({
          programName: stage.title ?? 'Stage',
          landingPageSlug: stage.slug ?? 'stage',
          value: (finalPriceCents ?? 0) / 100,
          currency: 'EUR',
          contentCategory: 'Inscription',
          utmSource: utm.utm_source,
          utmCampaign: utm.utm_campaign,
          utmAdset: utm.utm_adset,
          utmContent: utm.utm_content,
        });

        // Redirection dans le même onglet (et non window.open '_blank') :
        // sur mobile et dans les navigateurs intégrés (Instagram/Facebook),
        // l'ouverture d'un nouvel onglet après un await est bloquée comme une
        // pop-up, ce qui empêchait l'accès au paiement Stripe sur téléphone.
        setIsOpen(false);
        toast.success('Redirection vers le paiement...');
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Erreur lors de la création du paiement. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogOpen}>
      <DialogTrigger asChild>
        <Button size="lg" variant={variant} className="rounded-full">
          <CreditCard className="w-4 h-4 mr-2" />
          {label ?? `S'inscrire${buttonPriceDisplay ? ` - ${buttonPriceDisplay}` : ''}`}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Inscription au stage</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-4 rounded-lg bg-secondary/50 mb-4">
            <p className="font-semibold">{stage.title}</p>
            {stage.subtitle && (
              <p className="text-sm text-muted-foreground">{stage.subtitle}</p>
            )}
            {appliedPriceCents != null && (
              appliedPromo ? (
                <p className="mt-2">
                  <span className="text-sm text-muted-foreground line-through mr-2">
                    {formatEuros(appliedPriceCents)}
                  </span>
                  <span className="text-lg font-bold text-primary">
                    {formatEurosPrecise(finalPriceCents!)}
                  </span>
                </p>
              ) : (
                <p className="text-lg font-bold text-primary mt-2">
                  {formatEuros(appliedPriceCents)}
                </p>
              )
            )}
          </div>

          {hasDualPricing && memberPrice && externalPrice && (
            <div className="space-y-2">
              <Label>Tarif *</Label>
              <RadioGroup
                value={pricingType}
                onValueChange={(v) => setPricingType(v as PricingType)}
                className="gap-2"
              >
                <label
                  htmlFor="pricing-member"
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-secondary/40 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem id="pricing-member" value="member" />
                    <span className="text-sm">Étudiant <strong>WeiD</strong></span>
                  </div>
                  <span className="text-sm font-semibold text-primary">
                    {formatEuros(memberPrice)}
                  </span>
                </label>
                <label
                  htmlFor="pricing-external"
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-secondary/40 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem id="pricing-external" value="external" />
                    <span className="text-sm">Étudiant <strong>externe</strong></span>
                  </div>
                  <span className="text-sm font-semibold text-primary">
                    {formatEuros(externalPrice)}
                  </span>
                </label>
              </RadioGroup>
              <p className="text-xs text-muted-foreground">
                Le tarif WeiD est réservé aux étudiants inscrits à une prépa WeiD sur l'année 2026-2027.
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">Prénom *</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Nom *</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Téléphone</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
            />
          </div>

          {appliedPriceCents != null && (
            <div className="space-y-2">
              <Label htmlFor="promoCode">Code promo</Label>
              {appliedPromo ? (
                <div className="flex items-center justify-between p-3 rounded-lg border border-green-500/40 bg-green-500/5">
                  <div className="flex items-center gap-2 text-sm">
                    <Tag className="w-4 h-4 text-green-600" />
                    <span>
                      Code <strong>{appliedPromo.code}</strong> appliqué :{' '}
                      {appliedPromo.discount_amount_cents != null
                        ? `-${formatEurosPrecise(promoDiscountCents)}`
                        : <>-{appliedPromo.discount_percent}%{promoDiscountCents > 0 && (
                            <span className="text-muted-foreground"> ({formatEurosPrecise(promoDiscountCents)})</span>
                          )}</>}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemovePromo}
                    aria-label="Retirer le code promo"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    id="promoCode"
                    placeholder="Ex : HODEA10"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyPromo();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleApplyPromo}
                    disabled={isCheckingPromo || !promoInput.trim()}
                  >
                    {isCheckingPromo ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Appliquer'
                    )}
                  </Button>
                </div>
              )}
            </div>
          )}

          {depositInfo.available && (
            <div className="space-y-2">
              <Label>Modalité de paiement *</Label>
              <RadioGroup
                value={effectivePaymentPlan}
                onValueChange={(v) => setPaymentPlan(v as PaymentPlan)}
                className="gap-2"
              >
                <label
                  htmlFor="plan-full"
                  className="flex items-start justify-between p-3 rounded-lg border border-border hover:bg-secondary/40 cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <RadioGroupItem id="plan-full" value="full" className="mt-0.5" />
                    <div>
                      <div className="text-sm font-medium">Paiement intégral</div>
                      <div className="text-xs text-muted-foreground">Une seule transaction aujourd'hui</div>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-primary whitespace-nowrap">
                    {finalPriceCents != null ? formatEurosPrecise(finalPriceCents) : ''}
                  </span>
                </label>
                <label
                  htmlFor="plan-deposit"
                  className="flex items-start justify-between p-3 rounded-lg border border-border hover:bg-secondary/40 cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <RadioGroupItem id="plan-deposit" value="deposit" className="mt-0.5" />
                    <div>
                      <div className="text-sm font-medium">Paiement en 2 fois</div>
                      <div className="text-xs text-muted-foreground">
                        {formatEurosPrecise(depositInfo.depositCents)} maintenant + {formatEurosPrecise(depositInfo.balanceCents)} le {formatDateFR(depositInfo.balanceDueDate)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-primary whitespace-nowrap">
                      {formatEurosPrecise(depositInfo.depositCents)}
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                      puis {formatEurosPrecise(depositInfo.balanceCents)}
                    </div>
                  </div>
                </label>
              </RadioGroup>
              {effectivePaymentPlan === 'deposit' && (
                <p className="text-xs text-muted-foreground">
                  Votre carte sera enregistrée de façon sécurisée pour le prélèvement automatique
                  du solde. L'acompte n'est pas remboursable en cas d'annulation.
                </p>
              )}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Chargement...
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4 mr-2" />
                {effectivePaymentPlan === 'deposit'
                  ? `Régler l'acompte · ${depositInfo.available ? formatEurosPrecise(depositInfo.depositCents) : ''}`
                  : 'Procéder au paiement'}
              </>
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Paiement sécurisé par Stripe · Facture envoyée automatiquement par email
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
};
