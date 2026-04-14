import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type PricingType = "member" | "external";

interface CheckoutRequest {
  stageId: string;
  pricingType?: PricingType; // optionnel : 'member' (WeiD) | 'external'. Absent = tarif unique
  contactInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  successUrl: string;
  cancelUrl: string;
}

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

    const { stageId, pricingType, contactInfo, successUrl, cancelUrl }: CheckoutRequest = await req.json();

    console.log("Creating checkout for stage:", stageId, "pricingType:", pricingType ?? "single");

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

    const unitAmount = effectivePricingType === "member"
      ? stage.price_cents_member
      : stage.price_cents;

    if (!unitAmount) {
      throw new Error("Stage price is not configured");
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

    // ── Création/récupération du produit + prix Stripe ──────────────────────
    // On stocke 2 price IDs : stripe_price_id (externe / unique) et stripe_price_id_member (membre).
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

    // Clé du champ à utiliser selon le type de tarif
    const priceField =
      effectivePricingType === "member" ? "stripe_price_id_member" : "stripe_price_id";
    let priceId: string | null = (stage as any)[priceField] ?? null;

    if (!priceId) {
      const price = await stripe.prices.create({
        product: productId,
        unit_amount: unitAmount,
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

    // Create enrollment record
    const { data: enrollment, error: enrollmentError } = await supabase
      .from("stage_enrollments")
      .insert({
        stage_id: stageId,
        contact_id: contact.id,
        status: "pending",
        payment_status: "pending",
        pricing_type: effectivePricingType,
      })
      .select()
      .single();

    if (enrollmentError) {
      console.error("Error creating enrollment:", enrollmentError);
      throw new Error("Failed to create enrollment");
    }

    // Libellé complet affiché sur la facture Stripe
    const tierLabel = effectivePricingType === "member"
      ? "Tarif étudiant WeiD"
      : effectivePricingType === "external"
        ? "Tarif étudiant externe"
        : null;
    const invoiceDescription = tierLabel
      ? `Inscription - ${stage.title} (${tierLabel})`
      : `Inscription - ${stage.title}`;

    // Create Stripe checkout session with automatic invoice
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      line_items: [
        {
          price: priceId!,
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}&enrollment_id=${enrollment.id}`,
      cancel_url: cancelUrl,
      metadata: {
        stage_id: stageId,
        contact_id: contact.id,
        enrollment_id: enrollment.id,
        pricing_type: effectivePricingType ?? "single",
      },
      payment_intent_data: {
        metadata: {
          stage_id: stageId,
          contact_id: contact.id,
          enrollment_id: enrollment.id,
          pricing_type: effectivePricingType ?? "single",
        },
      },
      invoice_creation: {
        enabled: true,
        invoice_data: {
          description: invoiceDescription,
          metadata: {
            stage_id: stageId,
            contact_id: contact.id,
            enrollment_id: enrollment.id,
            pricing_type: effectivePricingType ?? "single",
          },
        },
      },
      locale: "fr",
    });

    // Update enrollment with session ID
    await supabase
      .from("stage_enrollments")
      .update({ stripe_session_id: session.id })
      .eq("id", enrollment.id);

    console.log("Checkout session created:", session.id);

    return new Response(
      JSON.stringify({
        url: session.url,
        sessionId: session.id,
        enrollmentId: enrollment.id,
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
