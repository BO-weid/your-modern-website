import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Combien de jours dans le passé on regarde en arrière pour rattraper
// d'éventuels soldes manqués (filet de sécurité).
const LOOKBACK_DAYS = 90;

interface ChargeOutcome {
  enrollmentId: string;
  status: "paid" | "action_required" | "failed" | "skipped";
  error?: string;
  invoiceId?: string;
  paymentIntentId?: string;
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
      httpClient: Stripe.createFetchHttpClient(),
    });

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Paramètre optionnel `dryRun` pour tests manuels
    let dryRun = false;
    let targetEnrollmentId: string | null = null;
    try {
      const body = await req.json();
      dryRun = body?.dryRun === true;
      targetEnrollmentId = body?.enrollmentId ?? null;
    } catch {
      // pas de body ou JSON invalide → on continue en mode normal
    }

    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const lookbackDate = new Date(today);
    lookbackDate.setUTCDate(lookbackDate.getUTCDate() - LOOKBACK_DAYS);
    const lookbackStr = lookbackDate.toISOString().slice(0, 10);

    console.log(
      "charge-stage-balance started",
      JSON.stringify({ todayStr, lookbackStr, dryRun, targetEnrollmentId }),
    );

    // Enrollments éligibles
    let query = supabase
      .from("stage_enrollments")
      .select("id, stage_id, contact_id, balance_amount_cents, balance_due_date, balance_status, stripe_customer_id, stripe_payment_method_id, payment_plan, pricing_type")
      .eq("payment_plan", "deposit")
      .in("balance_status", ["scheduled", "failed", "action_required"])
      .lte("balance_due_date", todayStr)
      .gte("balance_due_date", lookbackStr);

    if (targetEnrollmentId) {
      query = query.eq("id", targetEnrollmentId);
    }

    const { data: enrollments, error: fetchErr } = await query;

    if (fetchErr) {
      console.error("Error fetching enrollments:", fetchErr);
      throw new Error("Failed to fetch enrollments");
    }

    console.log(`Found ${enrollments?.length ?? 0} enrollment(s) with balance due`);

    const outcomes: ChargeOutcome[] = [];

    for (const e of (enrollments ?? [])) {
      if (dryRun) {
        outcomes.push({ enrollmentId: e.id, status: "skipped", error: "dryRun" });
        continue;
      }

      if (!e.stripe_customer_id || !e.stripe_payment_method_id) {
        const msg = "Missing stripe_customer_id or stripe_payment_method_id";
        console.error(msg, e.id);
        await supabase
          .from("stage_enrollments")
          .update({
            balance_status: "failed",
            balance_last_attempt_at: new Date().toISOString(),
            balance_last_error: msg,
          })
          .eq("id", e.id);
        outcomes.push({ enrollmentId: e.id, status: "failed", error: msg });
        continue;
      }
      if (!e.balance_amount_cents || e.balance_amount_cents <= 0) {
        const msg = "Invalid balance_amount_cents";
        console.error(msg, e.id, e.balance_amount_cents);
        await supabase
          .from("stage_enrollments")
          .update({
            balance_status: "failed",
            balance_last_attempt_at: new Date().toISOString(),
            balance_last_error: msg,
          })
          .eq("id", e.id);
        outcomes.push({ enrollmentId: e.id, status: "failed", error: msg });
        continue;
      }

      // Récupérer le titre du stage pour le libellé de facture
      const { data: stage } = await supabase
        .from("stages")
        .select("title, stripe_product_id")
        .eq("id", e.stage_id)
        .single();

      const stageTitle = stage?.title ?? "Stage WeiD";
      const tierLabel = e.pricing_type === "member"
        ? "Tarif étudiant WeiD"
        : e.pricing_type === "external"
          ? "Tarif étudiant externe"
          : null;
      const invoiceDescription = tierLabel
        ? `Solde 70% — ${stageTitle} (${tierLabel})`
        : `Solde 70% — ${stageTitle}`;

      // Marquer comme processing
      await supabase
        .from("stage_enrollments")
        .update({
          balance_status: "processing",
          balance_last_attempt_at: new Date().toISOString(),
          balance_last_error: null,
        })
        .eq("id", e.id);

      try {
        // Idempotency key stable par tentative-jour pour éviter les doubles prelèvements
        const idempotencyBase = `balance-${e.id}-${todayStr}`;

        // 1) Créer l'invoice item (montant du solde)
        await stripe.invoiceItems.create(
          {
            customer: e.stripe_customer_id,
            amount: e.balance_amount_cents,
            currency: "eur",
            description: invoiceDescription,
            metadata: {
              enrollment_id: e.id,
              stage_id: e.stage_id,
              contact_id: e.contact_id,
              payment_kind: "balance",
              pricing_type: e.pricing_type ?? "single",
            },
          },
          { idempotencyKey: `${idempotencyBase}-ii` },
        );

        // 2) Créer l'invoice avec charge automatique + payment_method par défaut
        const invoice = await stripe.invoices.create(
          {
            customer: e.stripe_customer_id,
            collection_method: "charge_automatically",
            default_payment_method: e.stripe_payment_method_id,
            auto_advance: true,
            description: invoiceDescription,
            metadata: {
              enrollment_id: e.id,
              stage_id: e.stage_id,
              contact_id: e.contact_id,
              payment_kind: "balance",
              pricing_type: e.pricing_type ?? "single",
            },
          },
          { idempotencyKey: `${idempotencyBase}-inv` },
        );

        // 3) Finaliser
        let finalized = await stripe.invoices.finalizeInvoice(
          invoice.id,
          { auto_advance: true },
          { idempotencyKey: `${idempotencyBase}-final` },
        );

        // 4) Tenter le paiement off_session
        let paid: Stripe.Invoice;
        try {
          paid = await stripe.invoices.pay(
            finalized.id,
            { payment_method: e.stripe_payment_method_id, off_session: true },
            { idempotencyKey: `${idempotencyBase}-pay` },
          );
        } catch (payErr) {
          // Stripe throws CardError (or StripeInvalidRequestError for some statuses)
          const errObj = payErr as Stripe.StripeRawError & { code?: string };
          const errCode = errObj.code ?? "unknown";
          const errMsg = errObj.message ?? "pay failed";
          console.error(`Invoice pay failed for ${e.id}:`, errCode, errMsg);

          // Récupérer l'invoice à jour (elle peut être passée en 'open' avec last_finalization_error / payment_intent requires_action)
          const refreshed = await stripe.invoices.retrieve(finalized.id, {
            expand: ["payment_intent"],
          });
          const pi = refreshed.payment_intent as Stripe.PaymentIntent | null;
          const requiresAction = pi?.status === "requires_action" || errCode === "authentication_required";

          const newStatus = requiresAction ? "action_required" : "failed";

          await supabase
            .from("stage_enrollments")
            .update({
              balance_status: newStatus,
              balance_invoice_id: refreshed.id,
              balance_invoice_url: refreshed.hosted_invoice_url ?? null,
              balance_payment_intent_id: (pi?.id as string | undefined) ?? null,
              balance_last_attempt_at: new Date().toISOString(),
              balance_last_error: `${errCode}: ${errMsg}`,
            })
            .eq("id", e.id);

          outcomes.push({
            enrollmentId: e.id,
            status: newStatus === "action_required" ? "action_required" : "failed",
            error: `${errCode}: ${errMsg}`,
            invoiceId: refreshed.id,
            paymentIntentId: pi?.id,
          });
          continue;
        }

        const paidPi = typeof paid.payment_intent === "string"
          ? paid.payment_intent
          : paid.payment_intent?.id ?? null;

        console.log(`Balance paid for enrollment ${e.id}: invoice=${paid.id} pi=${paidPi}`);

        await supabase
          .from("stage_enrollments")
          .update({
            balance_status: "paid",
            balance_paid_at: new Date().toISOString(),
            balance_invoice_id: paid.id,
            balance_invoice_url: paid.hosted_invoice_url ?? null,
            balance_payment_intent_id: paidPi,
            balance_last_attempt_at: new Date().toISOString(),
            balance_last_error: null,
            payment_status: "paid",
          })
          .eq("id", e.id);

        // Envoyer un email de reçu
        try {
          await fetch(`${supabaseUrl}/functions/v1/send-balance-receipt`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${supabaseKey}`,
            },
            body: JSON.stringify({ enrollmentId: e.id }),
          });
        } catch (emailErr) {
          console.error("Error sending balance receipt:", emailErr);
        }

        outcomes.push({
          enrollmentId: e.id,
          status: "paid",
          invoiceId: paid.id,
          paymentIntentId: paidPi ?? undefined,
        });
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error(`Unexpected error for enrollment ${e.id}:`, errMsg);
        await supabase
          .from("stage_enrollments")
          .update({
            balance_status: "failed",
            balance_last_attempt_at: new Date().toISOString(),
            balance_last_error: errMsg,
          })
          .eq("id", e.id);
        outcomes.push({ enrollmentId: e.id, status: "failed", error: errMsg });
      }
    }

    return new Response(
      JSON.stringify({
        processed: outcomes.length,
        outcomes,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      },
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("charge-stage-balance error:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      },
    );
  }
});
