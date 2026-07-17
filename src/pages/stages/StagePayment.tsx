import { useEffect, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { Loader2, ArrowLeft, Calendar, MapPin, Clock, Shield, CreditCard, BadgePercent } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { StageCheckoutButton, promoDiscountForPrice } from '@/components/StageCheckoutButton';
import type { AppliedPromo } from '@/components/StageCheckoutButton';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

const formatEuros = (cents: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(cents / 100);

const StagePayment = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const promoCodeParam = searchParams.get('code');
  const [stage, setStage] = useState<Tables<'stages'> | null>(null);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStage = async () => {
      if (!slug) {
        setError('Stage introuvable');
        setIsLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('stages')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'active')
        .single();

      if (fetchError || !data) {
        setError('Ce stage n\'existe pas ou n\'est plus disponible.');
        setIsLoading(false);
        return;
      }

      setStage(data);
      setIsLoading(false);
    };

    fetchStage();
  }, [slug]);

  // Code promo passé dans l'URL (?code=WEID100) : validé côté serveur pour ce
  // stage, puis pré-appliqué au checkout. Un code invalide est ignoré en silence.
  useEffect(() => {
    if (!stage || !promoCodeParam) return;
    let cancelled = false;
    supabase
      .rpc('validate_promo_code', { p_code: promoCodeParam, p_stage_slug: stage.slug ?? undefined })
      .then(({ data }) => {
        if (!cancelled) setAppliedPromo(data?.[0] ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [stage, promoCodeParam]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !stage) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20">
          <Card className="max-w-lg mx-auto">
            <CardContent className="pt-6 text-center space-y-4">
              <p className="text-muted-foreground">{error || 'Erreur inconnue'}</p>
              <Button asChild variant="outline">
                <Link to="/formations/prepa-ecg/stages">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voir tous les stages
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const hasDualPricing = stage.price_cents_member != null && stage.price_cents != null;
  const promoDiscountCents = appliedPromo && stage.price_cents != null
    ? promoDiscountForPrice(appliedPromo, stage.price_cents)
    : 0;
  const discountedPriceCents = stage.price_cents != null
    ? stage.price_cents - promoDiscountCents
    : null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-3">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Confirmer votre inscription
            </h1>
            <p className="text-lg text-muted-foreground">
              Finalisez votre inscription au stage en procédant au paiement sécurisé.
            </p>
          </div>

          {/* Bandeau remise (lien interne ?code=...) */}
          {appliedPromo && promoDiscountCents > 0 && stage.price_cents != null && (
            <div className="rounded-xl border-2 border-primary bg-primary/5 p-5 text-center space-y-2">
              <p className="inline-flex items-center gap-2 font-semibold text-primary">
                <BadgePercent className="w-5 h-5" />
                Tarif préférentiel {appliedPromo.partner_name ?? ''}
              </p>
              <p className="text-sm text-muted-foreground">
                Remise de <strong className="text-foreground">{formatEuros(promoDiscountCents)}</strong> appliquée
                automatiquement avec le code <strong className="text-foreground">{appliedPromo.code}</strong>.
              </p>
              <p>
                <span className="text-lg text-muted-foreground line-through mr-3">
                  {formatEuros(stage.price_cents)}
                </span>
                <span className="text-2xl font-bold text-primary">
                  {formatEuros(discountedPriceCents!)}
                </span>
              </p>
            </div>
          )}

          {/* Stage Summary */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div>
                <h2 className="text-xl font-semibold">{stage.title}</h2>
                {stage.subtitle && (
                  <p className="text-muted-foreground mt-1">{stage.subtitle}</p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                {stage.dates_text && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                    <span>{stage.dates_text}</span>
                  </div>
                )}
                {stage.duration && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="w-4 h-4 text-primary flex-shrink-0" />
                    <span>{stage.duration}</span>
                  </div>
                )}
                {stage.location && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                    <span>{stage.location}</span>
                  </div>
                )}
              </div>

              {/* Pricing info */}
              {hasDualPricing && stage.price_cents_member && stage.price_cents ? (
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Tarif étudiant WeiD</span>
                    <span className="font-semibold text-primary">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(stage.price_cents_member / 100)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Tarif externe</span>
                    <span className="font-semibold">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(stage.price_cents / 100)}
                    </span>
                  </div>
                </div>
              ) : stage.price_cents ? (
                <div className="border-t pt-4 flex justify-between items-center">
                  <span className="text-sm font-medium">Tarif</span>
                  {promoDiscountCents > 0 ? (
                    <span>
                      <span className="text-sm text-muted-foreground line-through mr-2">
                        {formatEuros(stage.price_cents)}
                      </span>
                      <span className="text-xl font-bold text-primary">
                        {formatEuros(discountedPriceCents!)}
                      </span>
                    </span>
                  ) : (
                    <span className="text-xl font-bold text-primary">
                      {formatEuros(stage.price_cents)}
                    </span>
                  )}
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* Payment CTA */}
          <div className="text-center space-y-4">
            <StageCheckoutButton
              stage={stage}
              label="Procéder au paiement"
              initialPromo={appliedPromo}
            />
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Shield className="w-3.5 h-3.5" />
              <span>Paiement sécurisé par Stripe · Possibilité de payer en 2 fois (30% + 70%)</span>
            </div>
          </div>

          {/* Back link */}
          <div className="text-center pt-4">
            <Button variant="ghost" size="sm" asChild>
              <Link to={`/formations/prepa-ecg/stages/${stage.slug}`}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour à la page du stage
              </Link>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default StagePayment;
