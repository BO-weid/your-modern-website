import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

// Function to send confirmation email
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
        event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
      } catch (err) {
        console.error("Webhook signature verification failed:", err);
        return new Response(
          JSON.stringify({ error: "Webhook signature verification failed" }),
          { status: 400, headers: corsHeaders }
        );
      }
    } else {
      // For testing without webhook secret
      event = JSON.parse(body);
      console.log("Warning: Webhook signature not verified");
    }

    console.log("Processing webhook event:", event.type);

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log("Checkout completed:", session.id);

        const enrollmentId = session.metadata?.enrollment_id;
        if (enrollmentId) {
          // Retrieve invoice URL if invoice was created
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

          const { error } = await supabase
            .from("stage_enrollments")
            .update({
              status: "confirmed",
              payment_status: "paid",
              stripe_payment_intent_id: session.payment_intent as string,
              amount_paid_cents: session.amount_total,
              paid_at: new Date().toISOString(),
              invoice_url: invoiceUrl,
              invoice_number: invoiceNumber,
            })
            .eq("id", enrollmentId);

          if (error) {
            console.error("Error updating enrollment:", error);
          } else {
            console.log("Enrollment updated successfully:", enrollmentId);
            
            // Send confirmation email
            await sendConfirmationEmail(supabaseUrl, enrollmentId);
          }
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log("Payment failed:", paymentIntent.id);

        const enrollmentId = paymentIntent.metadata?.enrollment_id;
        if (enrollmentId) {
          await supabase
            .from("stage_enrollments")
            .update({
              payment_status: "failed",
            })
            .eq("id", enrollmentId);
        }
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        console.log("Charge refunded:", charge.id);

        // Find enrollment by payment intent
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
