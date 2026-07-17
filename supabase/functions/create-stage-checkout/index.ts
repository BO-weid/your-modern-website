import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type PricingType = "member" | "external";
type PaymentPlan = "full" | "deposit";

interface CheckoutRequest {
  stageId: string;
  pricingType?: PricingType; // optionnel : 'member' (WeiD) | 'external'. Absent = tarif unique
  paymentPlan?: PaymentPlan; // 'full' (défaut) | 'deposit' (30% maintenant + 70% à J-30)
  promoCode?: string; // optionnel : code promo partenaire (ex. HODEA10) ou interne (ex. WEID100)
  contactInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  successUrl: string;
  cancelUrl: string;
}

// Nombre de jours avant le stage où le solde est prélevé automatiquement
const BALANCE_DUE_DAYS_BEFORE_START = 30;
// Part d'acompte (30 %)
const DEPOSIT_RATIO = 0.30;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      throw new Error("Stripe secret key not configured");
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: "2023-10-16",
    });

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { stageId, pricingType, paymentPlan, promoCode, contactInfo, successUrl, cancelUrl }: CheckoutRequest = await req.json();

    const effectivePaymentPlan: PaymentPlan = paymentPlan === "deposit" ? "deposit" : "full";

    console.log(
      "Creating checkout for stage:",
      stageId,
      "pricingType:",
      pricingType ?? "single",
      "paymentPlan:",
      effectivePaymentPlan,
    );

    // Get stage details
    const { data: stage, error: stageError } = await supabase
      .from("stages")
      .select("*")
      .eq("id", stageId)
      .single();

    if (stageError || !stage) {
      console.error("Stage not found:", stageError);
      throw new Error("Stage not found");
    }

    if (stage.price_on_request) {
      throw new Error("This stage requires contact for pricing");
    }

    // ── Résolution du tarif selon pricingType ───────────────────────────────
    const hasDualPricing = stage.price_cents_member != null;
    const effectivePricingType: PricingType | null = hasDualPricing
      ? (pricingType === "member" ? "member" : "external")
      : null; // pas de double tarif → pricing_type null en DB

    const listPriceCents: number = effectivePricingType === "member"
      ? stage.price_cents_member
      : stage.price_cents;

    if (!listPriceCents) {
      throw new Error("Stage price is not configured");
    }

    // ── Code promo partenaire / interne ─────────────────────────────────────
    // Validé côté serveur via la RPC (active + fenêtre de validité + restriction
    // éventuelle à un stage) : le prix envoyé à Stripe est toujours recalculé
    // ici, jamais fourni par le client.
    let promo: {
      code: string;
      discount_percent: number | null;
      discount_amount_cents: number | null;
      stage_slug: string | null;
      partner_name: string | null;
    } | null = null;
    if (promoCode && promoCode.trim()) {
      const { data: promoRows, error: promoError } = await supabase
        .rpc("validate_promo_code", { p_code: promoCode.trim(), p_stage_slug: stage.slug });
      if (promoError) {
        console.error("Promo code validation error:", promoError);
        throw new Error("Erreur lors de la validation du code promo");
      }
      promo = promoRows?.[0] ?? null;
      if (!promo) {
        throw new Error("Code promo invalide, expiré ou non valable pour ce stage");
      }
      if (promo.stage_slug && promo.stage_slug !== stage.slug) {
        throw new Error("Code promo non valable pour ce stage");
      }
    }

    const promoDiscountCents = promo
      ? (promo.discount_amount_cents != null
          ? Math.min(promo.discount_amount_cents, listPriceCents)
          : Math.round(listPriceCents * ((promo.discount_percent ?? 0) / 100)))
      : 0;
    const totalAmountCents = listPriceCents - promoDiscountCents;

    // ── Plan de paiement ────────────────────────────────────────────────────
    // Le plan "deposit" n'est proposé que si le stage a une start_date connue
    // (pour pouvoir calculer la date d'échéance du solde).
    if (effectivePaymentPlan === "deposit" && !stage.start_date) {
      throw new Error("Deposit payment plan unavailable: stage has no start_date");
    }

    const depositAmountCents = Math.round(totalAmountCents * DEPOSIT_RATIO);
    const balanceAmountCents = totalAmountCents - depositAmountCents;

    // Date d'échéance du solde (uniquement pour plan deposit)
    let balanceDueDate: string | null = null;
    if (effectivePaymentPlan === "deposit" && stage.start_date) {
      const start = new Date(stage.start_date + "T00:00:00Z");
      start.setUTCDate(start.getUTCDate() - BALANCE_DUE_DAYS_BEFORE_START);
      balanceDueDate = start.toISOString().slice(0, 10); // YYYY-MM-DD
    }

    // Find or create contact
    let contact;
    const { data: existingContact } = await supabase
      .from("contacts")
      .select("*")
      .eq("email", contactInfo.email)
      .single();

    if (existingContact) {
      contact = existingContact;
    } else {
      const { data: newContact, error: contactError } = await supabase
        .from("contacts")
        .insert({
          first_name: contactInfo.firstName,
          last_name: contactInfo.lastName,
          email: contactInfo.email,
          phone: contactInfo.phone,
          source: "stage_checkout",
          programs_interested: [stage.title],
        })
        .select()
        .single();

      if (contactError) {
        console.error("Error creating contact:", contactError);
        throw new Error("Failed to create contact");
      }
      contact = newContact;
    }

    // Create or get Stripe customer
    let customerId: string;
    const existingCustomers = await stripe.customers.list({
      email: contactInfo.email,
      limit: 1,
    });

    if (existingCustomers.data.length > 0) {
      customerId = existingCustomers.data[0].id;
    } else {
      const customer = await stripe.customers.create({
        email: contactInfo.email,
        name: `${contactInfo.firstName} ${contactInfo.lastName}`,
        phone: contactInfo.phone,
        metadata: {
          contact_id: contact.id,
        },
      });
      customerId = customer.id;
    }

    // ── Création/récupération du produit Stripe ─────────────────────────────
    let productId = stage.stripe_product_id;
    if (!productId) {
      const product = await stripe.products.create({
        name: stage.title,
        description: stage.subtitle || stage.description || undefined,
        metadata: { stage_id: stage.id },
      });
      productId = product.id;
      await supabase
        .from("stages")
        .update({ stripe_product_id: productId })
        .eq("id", stage.id);
    }

    // ── Line items ──────────────────────────────────────────────────────────
    // Plan full  → price_id Stripe réutilisable (stocké sur la table stages)
    //              sauf code promo : price_data inline au montant remisé
    // Plan deposit → price_data inline (montant adhoc = 30 % du total)
    let lineItems: Stripe.Checkout.SessionCreateParams.LineItem[];

    if (effectivePaymentPlan === "full" && promo) {
      lineItems = [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: totalAmountCents,
            product: productId,
          },
        },
      ];
    } else if (effectivePaymentPlan === "full") {
      const priceField = effectivePricingType === "member" ? "stripe_price_id_member" : "stripe_price_id";
      let priceId: string | null = (stage as any)[priceField] ?? null;

      if (!priceId) {
        const price = await stripe.prices.create({
          product: productId,
          unit_amount: totalAmountCents,
          currency: "eur",
          metadata: {
            stage_id: stage.id,
            pricing_type: effectivePricingType ?? "single",
          },
        });
        priceId = price.id;
        await supabase
          .from("stages")
          .update({ [priceField]: priceId })
          .eq("id", stage.id);
      }

      lineItems = [{ price: priceId!, quantity: 1 }];
    } else {
      // Plan deposit — price_data inline pour le montant de l'acompte
      lineItems = [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: depositAmountCents,
            product: productId,
          },
        },
      ];
    }

    // ── Enrollment ──────────────────────────────────────────────────────────
    const initialBalanceStatus = effectivePaymentPlan === "deposit" ? "scheduled" : "not_applicable";

    const { data: enrollment, error: enrollmentError } = await supabase
      .from("stage_enrollments")
      .insert({
        stage_id: stageId,
        contact_id: contact.id,
        status: "pending",
        payment_status: "pending",
        pricing_type: effectivePricingType,
        payment_plan: effectivePaymentPlan,
        total_amount_cents: totalAmountCents,
        deposit_amount_cents: effectivePaymentPlan === "deposit" ? depositAmountCents : null,
        balance_amount_cents: effectivePaymentPlan === "deposit" ? balanceAmountCents : null,
        balance_due_date: balanceDueDate,
        balance_status: initialBalanceStatus,
        stripe_customer_id: customerId,
        promo_code: promo?.code ?? null,
        promo_discount_cents: promo ? promoDiscountCents : null,
      })
      .select()
      .single();

    if (enrollmentError) {
      console.error("Error creating enrollment:", enrollmentError);
      throw new Error("Failed to create enrollment");
    }

    // Libellé affiché sur la facture Stripe
    const tierLabel = effectivePricingType === "member"
      ? "Tarif étudiant WeiD"
      : effectivePricingType === "external"
        ? "Tarif étudiant externe"
        : null;

    const promoDiscountLabel = promo
      ? (promo.discount_amount_cents != null
          ? `-${(promoDiscountCents / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} €`
          : `-${promo.discount_percent}%`)
      : "";
    const promoLabel = promo ? ` — Code promo ${promo.code} (${promoDiscountLabel})` : "";

    const invoiceDescription = (effectivePaymentPlan === "deposit"
      ? (tierLabel
          ? `Acompte 30% — ${stage.title} (${tierLabel})`
          : `Acompte 30% — ${stage.title}`)
      : (tierLabel
          ? `Inscription - ${stage.title} (${tierLabel})`
          : `Inscription - ${stage.title}`)) + promoLabel;

    // ── Metadata partagé (session + PI + invoice) ───────────────────────────
    const sharedMetadata: Record<string, string> = {
      stage_id: stageId,
      contact_id: contact.id,
      enrollment_id: enrollment.id,
      pricing_type: effectivePricingType ?? "single",
      payment_plan: effectivePaymentPlan,
      total_amount_cents: String(totalAmountCents),
    };
    if (promo) {
      sharedMetadata.promo_code = promo.code;
      sharedMetadata.promo_discount_cents = String(promoDiscountCents);
      sharedMetadata.list_price_cents = String(listPriceCents);
    }
    if (effectivePaymentPlan === "deposit") {
      sharedMetadata.deposit_amount_cents = String(depositAmountCents);
      sharedMetadata.balance_amount_cents = String(balanceAmountCents);
      if (balanceDueDate) sharedMetadata.balance_due_date = balanceDueDate;
    }

    // ── PaymentIntent data ──────────────────────────────────────────────────
    const paymentIntentData: Stripe.Checkout.SessionCreateParams.PaymentIntentData = {
      metadata: sharedMetadata,
    };

    // Plan deposit : on sauvegarde la carte pour prélever le solde off_session
    if (effectivePaymentPlan === "deposit") {
      paymentIntentData.setup_future_usage = "off_session";
    }

    // ── Création de la session Checkout ─────────────────────────────────────
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      line_items: lineItems,
      mode: "payment",
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}&enrollment_id=${enrollment.id}`,
      cancel_url: cancelUrl,
      metadata: sharedMetadata,
      payment_intent_data: paymentIntentData,
      invoice_creation: {
        enabled: true,
        invoice_data: {
          description: invoiceDescription,
          metadata: sharedMetadata,
        },
      },
      locale: "fr",
    });

    // Update enrollment with session ID
    await supabase
      .from("stage_enrollments")
      .update({ stripe_session_id: session.id })
      .eq("id", enrollment.id);

    const checkoutAmountCents = effectivePaymentPlan === "deposit" ? depositAmountCents : totalAmountCents;
    console.log("Checkout session created:", session.id, "amount:", checkoutAmountCents);

    return new Response(
      JSON.stringify({
        url: session.url,
        sessionId: session.id,
        enrollmentId: enrollment.id,
        paymentPlan: effectivePaymentPlan,
        totalAmountCents,
        promoCode: promo?.code ?? null,
        promoDiscountCents: promo ? promoDiscountCents : null,
        depositAmountCents: effectivePaymentPlan === "deposit" ? depositAmountCents : null,
        balanceAmountCents: effectivePaymentPlan === "deposit" ? balanceAmountCents : null,
        balanceDueDate,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error creating checkout:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
