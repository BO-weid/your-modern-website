import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface RefundRequest {
  enrollmentId: string;
  reason?: "duplicate" | "fraudulent" | "requested_by_customer";
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Verify admin authorization
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      console.error("No authorization header provided");
      return new Response(
        JSON.stringify({ error: "Authorization required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      console.error("Invalid token:", userError?.message);
      return new Response(
        JSON.stringify({ error: "Invalid authorization token" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if user is admin using a client with the user's token
    const userSupabase = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } }
    });
    
    const { data: isAdmin, error: adminError } = await userSupabase.rpc("is_admin");

    if (adminError || !isAdmin) {
      console.error("User is not admin:", user.id);
      return new Response(
        JSON.stringify({ error: "Admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Admin verified, processing refund...");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      throw new Error("Stripe secret key not configured");
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: "2023-10-16",
    });

    const { enrollmentId, reason = "requested_by_customer" }: RefundRequest = await req.json();

    console.log("Processing refund for enrollment:", enrollmentId);

    // Get enrollment details
    const { data: enrollment, error: fetchError } = await supabase
      .from("stage_enrollments")
      .select(`
        id,
        stripe_payment_intent_id,
        amount_paid_cents,
        payment_status,
        contact:contacts(first_name, last_name, email),
        stage:stages(title)
      `)
      .eq("id", enrollmentId)
      .single();

    if (fetchError || !enrollment) {
      throw new Error("Enrollment not found");
    }

    if (enrollment.payment_status !== "paid") {
      throw new Error("Cannot refund: payment status is not 'paid'");
    }

    if (!enrollment.stripe_payment_intent_id) {
      throw new Error("Cannot refund: no payment intent found");
    }

    console.log("Creating refund for payment intent:", enrollment.stripe_payment_intent_id);

    // Create refund in Stripe
    const refund = await stripe.refunds.create({
      payment_intent: enrollment.stripe_payment_intent_id,
      reason: reason,
    });

    console.log("Refund created:", refund.id);

    // Update enrollment status
    const { error: updateError } = await supabase
      .from("stage_enrollments")
      .update({
        payment_status: "refunded",
        status: "cancelled",
        updated_at: new Date().toISOString(),
      })
      .eq("id", enrollmentId);

    if (updateError) {
      console.error("Error updating enrollment:", updateError);
      // Don't throw - refund was successful, just log the error
    }

    // Send refund confirmation email
    const contact = enrollment.contact as unknown as { first_name: string; email: string };
    const stage = enrollment.stage as unknown as { title: string };

    try {
      const { Resend } = await import("https://esm.sh/resend@2.0.0");
      const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

      await resend.emails.send({
        from: "WeiD <contact@weid.education>",
        to: [contact.email],
        subject: `Confirmation de remboursement - ${stage.title}`,
        html: `
          <h1>Remboursement confirmé</h1>
          <p>Bonjour ${contact.first_name},</p>
          <p>Nous confirmons le remboursement de votre inscription au stage <strong>${stage.title}</strong>.</p>
          <p>Le montant de <strong>${((enrollment.amount_paid_cents || 0) / 100).toFixed(2)} €</strong> sera crédité sur votre compte dans les 5 à 10 jours ouvrés.</p>
          <p>Si vous avez des questions, n'hésitez pas à nous contacter.</p>
          <p>Cordialement,<br>L'équipe WEID Prépa</p>
        `,
      });
      console.log("Refund confirmation email sent");
    } catch (emailError) {
      console.error("Failed to send refund email:", emailError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        refundId: refund.id,
        amount: refund.amount,
        status: refund.status,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Refund error:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
