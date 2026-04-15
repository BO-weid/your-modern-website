import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface BalanceReceiptRequest {
  enrollmentId: string;
}

const formatEuros = (cents: number | null | undefined) => {
  if (cents == null) return "—";
  return `${(cents / 100).toFixed(2).replace(".", ",")} €`;
};

const formatDateFR = (iso: string | null | undefined) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) throw new Error("RESEND_API_KEY not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);
    const resend = new Resend(resendKey);

    const { enrollmentId }: BalanceReceiptRequest = await req.json();
    if (!enrollmentId) throw new Error("enrollmentId is required");

    const { data: enrollment, error: enrollmentError } = await supabase
      .from("stage_enrollments")
      .select(`
        id,
        total_amount_cents,
        deposit_amount_cents,
        balance_amount_cents,
        balance_invoice_url,
        balance_paid_at,
        pricing_type,
        stage:stages(title, subtitle, dates_text, location, address, calendly_url, start_date),
        contact:contacts(first_name, last_name, email)
      `)
      .eq("id", enrollmentId)
      .single();

    if (enrollmentError || !enrollment) {
      console.error("Enrollment not found:", enrollmentError);
      throw new Error("Enrollment not found");
    }

    const stage = enrollment.stage as any;
    const contact = enrollment.contact as any;

    if (!contact?.email) {
      throw new Error("Contact email missing");
    }

    const siteUrl = "https://weid.education";

    const tierLabel = enrollment.pricing_type === "member"
      ? "Tarif étudiant WeiD"
      : enrollment.pricing_type === "external"
        ? "Tarif étudiant externe"
        : null;

    const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Solde réglé — ${stage.title}</title>
</head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f9fafb;color:#111827;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;">
    <div style="background:linear-gradient(135deg,#0f766e 0%,#14b8a6 100%);padding:32px 24px;text-align:center;color:#ffffff;">
      <div style="font-size:32px;margin-bottom:8px;">✓</div>
      <h1 style="margin:0;font-size:22px;font-weight:600;">Solde de votre stage réglé</h1>
      <p style="margin:8px 0 0;opacity:0.9;font-size:14px;">Votre inscription est maintenant intégralement payée.</p>
    </div>

    <div style="padding:28px 24px;">
      <p style="margin:0 0 12px;font-size:16px;">Bonjour ${contact.first_name || ""},</p>
      <p style="margin:0 0 20px;font-size:15px;line-height:1.6;">
        Nous vous confirmons le prélèvement du <strong>solde</strong> pour votre inscription au stage
        <strong>${stage.title}</strong>${tierLabel ? ` (${tierLabel})` : ""}. Votre place est entièrement réservée.
      </p>

      <div style="background:#f3f4f6;border-radius:10px;padding:18px 20px;margin:20px 0;">
        <div style="font-size:13px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:10px;">Détail du paiement</div>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr>
            <td style="padding:4px 0;color:#6b7280;">Acompte (30%)</td>
            <td style="padding:4px 0;text-align:right;">${formatEuros(enrollment.deposit_amount_cents)}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;color:#111827;font-weight:600;">Solde prélevé</td>
            <td style="padding:4px 0;text-align:right;font-weight:600;color:#0f766e;">${formatEuros(enrollment.balance_amount_cents)}</td>
          </tr>
          <tr style="border-top:1px solid #e5e7eb;">
            <td style="padding:8px 0 0;color:#111827;font-weight:600;">Total réglé</td>
            <td style="padding:8px 0 0;text-align:right;font-weight:600;">${formatEuros(enrollment.total_amount_cents)}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;color:#6b7280;">Date du prélèvement</td>
            <td style="padding:4px 0;text-align:right;color:#6b7280;">${formatDateFR(enrollment.balance_paid_at)}</td>
          </tr>
        </table>
      </div>

      <div style="background:#ecfeff;border-left:4px solid #0f766e;border-radius:6px;padding:14px 18px;margin:20px 0;">
        <div style="font-size:13px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">Rappel du stage</div>
        <div style="font-size:15px;font-weight:600;margin-bottom:4px;">${stage.title}</div>
        ${stage.subtitle ? `<div style=\"font-size:14px;color:#4b5563;margin-bottom:6px;\">${stage.subtitle}</div>` : ""}
        <div style="font-size:14px;color:#374151;">📅 ${stage.dates_text || formatDateFR(stage.start_date)}</div>
        ${stage.location ? `<div style=\"font-size:14px;color:#374151;\">📍 ${stage.location}${stage.address ? ` — ${stage.address}` : ""}</div>` : ""}
      </div>

      ${enrollment.balance_invoice_url ? `
        <div style="text-align:center;margin:26px 0;">
          <a href="${enrollment.balance_invoice_url}" style="display:inline-block;background:#0f766e;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:600;font-size:15px;">
            Télécharger la facture du solde
          </a>
        </div>
      ` : ""}

      <p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#4b5563;">
        Un grand merci pour votre confiance. Nous restons à votre disposition pour toute question —
        il suffit de répondre à cet email.
      </p>

      <p style="margin:20px 0 0;font-size:14px;color:#4b5563;">
        À très bientôt,<br/>
        <strong>L'équipe WeiD</strong>
      </p>
    </div>

    <div style="padding:18px 24px;text-align:center;font-size:12px;color:#9ca3af;border-top:1px solid #e5e7eb;">
      WeiD Éducation • <a href="${siteUrl}" style="color:#0f766e;text-decoration:none;">weid.education</a>
    </div>
  </div>
</body>
</html>`;

    const { data, error } = await resend.emails.send({
      from: "WeiD <contact@weid.education>",
      to: [contact.email],
      subject: `✓ Solde réglé — ${stage.title}`,
      html,
    });

    if (error) {
      console.error("Resend error:", error);
      throw new Error(`Failed to send email: ${error.message || error}`);
    }

    console.log("Balance receipt email sent:", data?.id, "to:", contact.email);

    return new Response(
      JSON.stringify({ success: true, emailId: data?.id }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error sending balance receipt:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
