import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

// Envoie l'email de confirmation d'inscription (stage)
async function sendConfirmationEmail(supabaseUrl: string, enrollmentId: string) {
  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/send-stage-confirmation`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
      },
      body: JSON.stringify({ enrollmentId }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Failed to send confirmation email:", errorText);
    } else {
      console.log("Confirmation email sent successfully for enrollment:", enrollmentId);
    }
  } catch (error) {
    console.error("Error calling send-stage-confirmation:", error);
  }
}

// Envoie l'email de reçu pour le solde prélevé
async function sendBalanceReceiptEmail(supabaseUrl: string, enrollmentId: string) {
  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/send-balance-receipt`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
      },
      body: JSON.stringify({ enrollmentId }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Failed to send balance receipt email:", errorText);
    } else {
      console.log("Balance receipt email sent for enrollment:", enrollmentId);
    }
  } catch (error) {
    console.error("Error calling send-balance-receipt:", error);
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

    if (!stripeKey) {
      throw new Error("Stripe secret key not configured");
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: "2023-10-16",
    });

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    let event: Stripe.Event;

    if (webhookSecret && signature) {
      try {
        event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
      } catch (err) {
        console.error("Webhook signature verification failed:", err);
        return new Response(
          JSON.stringify({ error: "Webhook signature verification failed" }),
          { status: 400, headers: corsHeaders }
        );
      }
    } else {
      // Mode dev sans secret (à éviter en prod)
      event = JSON.parse(body);
      console.log("Warning: Webhook signature not verified");
    }

    console.log("Processing webhook event:", event.type);

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log("Checkout completed:", session.id);

        const enrollmentId = session.metadata?.enrollment_id;
        const paymentPlan = session.metadata?.payment_plan ?? "full";

        if (!enrollmentId) {
          console.warn("checkout.session.completed without enrollment_id metadata");
          break;
        }

        // Récupérer invoice_url et invoice_number si une invoice a été créée par Checkout
        let invoiceUrl: string | null = null;
        let invoiceNumber: string | null = null;
        if (session.invoice) {
          try {
            const invoice = await stripe.invoices.retrieve(session.invoice as string);
            invoiceUrl = invoice.hosted_invoice_url || null;
            invoiceNumber = invoice.number || null;
            console.log("Invoice retrieved:", { invoiceUrl, invoiceNumber });
          } catch (invoiceError) {
            console.error("Error retrieving invoice:", invoiceError);
          }
        }

        // Pour le plan "deposit", on récupère le PaymentMethod afin de prélever
        // le solde off_session plus tard via charge-stage-balance.
        let stripePaymentMethodId: string | null = null;
        let stripeCustomerId: string | null = (session.customer as string) ?? null;

        if (paymentPlan === "deposit" && session.payment_intent) {
          try {
            const pi = await stripe.paymentIntents.retrieve(session.payment_intent as string);
            stripePaymentMethodId = (pi.payment_method as string) ?? null;
            if (!stripeCustomerId) {
              stripeCustomerId = (pi.customer as string) ?? null;
            }
            console.log("Deposit PaymentIntent retrieved:", {
              pi: pi.id,
              payment_method: stripePaymentMethodId,
              customer: stripeCustomerId,
            });
          } catch (piErr) {
            console.error("Error retrieving payment intent for deposit:", piErr);
          }
        }

        // Construire l'update selon le plan
        const update: Record<string, unknown> = {
          status: "confirmed",
          stripe_payment_intent_id: session.payment_intent as string,
          amount_paid_cents: session.amount_total,
          paid_at: new Date().toISOString(),
          invoice_url: invoiceUrl,
          invoice_number: invoiceNumber,
        };

        if (stripeCustomerId) {
          update.stripe_customer_id = stripeCustomerId;
        }

        if (paymentPlan === "deposit") {
          // Acompte payé : l'inscription est confirmée mais il reste le solde à venir
          update.payment_status = "deposit_paid";
          if (stripePaymentMethodId) {
            update.stripe_payment_method_id = stripePaymentMethodId;
          }
          // balance_status a déjà été mis à "scheduled" par create-stage-checkout
        } else {
          // Paiement intégral
          update.payment_status = "paid";
        }

        const { error } = await supabase
          .from("stage_enrollments")
          .update(update)
          .eq("id", enrollmentId);

        if (error) {
          console.error("Error updating enrollment:", error);
        } else {
          console.log("Enrollment updated successfully:", enrollmentId, "plan:", paymentPlan);
          // Email de confirmation (compatible full + deposit)
          await sendConfirmationEmail(supabaseUrl, enrollmentId);
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log("Payment failed:", paymentIntent.id);

        const enrollmentId = paymentIntent.metadata?.enrollment_id;
        const paymentKind = paymentIntent.metadata?.payment_kind;

        if (!enrollmentId) break;

        if (paymentKind === "balance") {
          // Echec spécifique du prélèvement du solde
          await supabase
            .from("stage_enrollments")
            .update({
              balance_status: "failed",
              balance_last_attempt_at: new Date().toISOString(),
              balance_last_error: paymentIntent.last_payment_error?.message ?? "payment_failed",
            })
            .eq("id", enrollmentId);
        } else {
          // Echec du paiement initial (acompte ou full)
          await supabase
            .from("stage_enrollments")
            .update({
              payment_status: "failed",
            })
            .eq("id", enrollmentId);
        }
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        const paymentKind = invoice.metadata?.payment_kind;
        const enrollmentId = invoice.metadata?.enrollment_id;

        console.log("Invoice payment succeeded:", invoice.id, "kind:", paymentKind);

        // On traite ici uniquement les invoices du solde (balance).
        // Les invoices générées par Checkout pour l'acompte sont traitées via checkout.session.completed.
        if (paymentKind === "balance" && enrollmentId) {
          const paymentIntentId = typeof invoice.payment_intent === "string"
            ? invoice.payment_intent
            : invoice.payment_intent?.id ?? null;

          const { error } = await supabase
            .from("stage_enrollments")
            .update({
              balance_status: "paid",
              balance_paid_at: new Date().toISOString(),
              balance_invoice_id: invoice.id,
              balance_invoice_url: invoice.hosted_invoice_url ?? null,
              balance_payment_intent_id: paymentIntentId,
              balance_last_error: null,
              payment_status: "paid",
            })
            .eq("id", enrollmentId);

          if (error) {
            console.error("Error updating enrollment after balance invoice paid:", error);
          } else {
            console.log("Balance marked as paid for enrollment:", enrollmentId);
            await sendBalanceReceiptEmail(supabaseUrl, enrollmentId);
          }
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const paymentKind = invoice.metadata?.payment_kind;
        const enrollmentId = invoice.metadata?.enrollment_id;

        console.log("Invoice payment failed:", invoice.id, "kind:", paymentKind);

        if (paymentKind === "balance" && enrollmentId) {
          const pi = invoice.payment_intent as Stripe.PaymentIntent | string | null;
          let requiresAction = false;
          let piId: string | null = null;

          if (pi && typeof pi !== "string") {
            requiresAction = pi.status === "requires_action";
            piId = pi.id;
          } else if (typeof pi === "string") {
            piId = pi;
            try {
              const retrieved = await stripe.paymentIntents.retrieve(pi);
              requiresAction = retrieved.status === "requires_action";
            } catch (e) {
              console.error("Error retrieving PI for failed balance invoice:", e);
            }
          }

          const newStatus = requiresAction ? "action_required" : "failed";

          await supabase
            .from("stage_enrollments")
            .update({
              balance_status: newStatus,
              balance_invoice_id: invoice.id,
              balance_invoice_url: invoice.hosted_invoice_url ?? null,
              balance_payment_intent_id: piId,
              balance_last_attempt_at: new Date().toISOString(),
              balance_last_error: invoice.last_finalization_error?.message ??
                "invoice.payment_failed",
            })
            .eq("id", enrollmentId);
        }
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        console.log("Charge refunded:", charge.id);

        // Chercher l'enrollment via le payment_intent
        const { data: enrollment } = await supabase
          .from("stage_enrollments")
          .select("*")
          .eq("stripe_payment_intent_id", charge.payment_intent)
          .single();

        if (enrollment) {
          await supabase
            .from("stage_enrollments")
            .update({
              payment_status: "refunded",
              status: "cancelled",
            })
            .eq("id", enrollment.id);
        }
        break;
      }

      default:
        console.log("Unhandled event type:", event.type);
    }

    return new Response(
      JSON.stringify({ received: true }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Webhook error:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
