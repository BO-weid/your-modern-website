import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ReminderRequest {
  enrollmentId?: string; // If provided, send to specific enrollment
  hoursOld?: number; // If provided, send to all pending enrollments older than X hours
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { enrollmentId, hoursOld = 24 }: ReminderRequest = await req.json();
    
    console.log("Processing payment reminders", { enrollmentId, hoursOld });

    let enrollmentsToRemind = [];

    if (enrollmentId) {
      // Send to specific enrollment
      const { data, error } = await supabase
        .from("stage_enrollments")
        .select(`
          id,
          created_at,
          stage:stages(title, subtitle, slug, price_cents, price_display),
          contact:contacts(first_name, last_name, email)
        `)
        .eq("id", enrollmentId)
        .eq("payment_status", "pending")
        .single();

      if (error || !data) {
        throw new Error("Enrollment not found or already paid");
      }
      enrollmentsToRemind = [data];
    } else {
      // Get all pending enrollments older than X hours
      const cutoffDate = new Date();
      cutoffDate.setHours(cutoffDate.getHours() - hoursOld);

      const { data, error } = await supabase
        .from("stage_enrollments")
        .select(`
          id,
          created_at,
          stage:stages(title, subtitle, slug, price_cents, price_display),
          contact:contacts(first_name, last_name, email)
        `)
        .eq("payment_status", "pending")
        .lt("created_at", cutoffDate.toISOString());

      if (error) {
        throw new Error(`Failed to fetch enrollments: ${error.message}`);
      }
      enrollmentsToRemind = data || [];
    }

    console.log(`Found ${enrollmentsToRemind.length} enrollments to remind`);

    const results = [];
    const siteUrl = Deno.env.get("SITE_URL") || "https://weid.education";

    for (const enrollment of enrollmentsToRemind) {
      const stage = enrollment.stage as unknown as { title: string; subtitle: string; slug: string; price_cents: number; price_display: string };
      const contact = enrollment.contact as unknown as { first_name: string; last_name: string; email: string };

      const priceDisplay = stage.price_display || (stage.price_cents ? `${stage.price_cents / 100}€` : '');
      const checkoutUrl = `${siteUrl}/formations/prepa-ecg/stages/${stage.slug}`;

      const emailHtml = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 40px 40px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 700;">
                ⏳ Votre inscription est en attente
              </h1>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              <p style="margin: 0 0 20px; font-size: 18px; color: #333;">
                Bonjour <strong>${contact.first_name}</strong>,
              </p>
              
              <p style="margin: 0 0 20px; font-size: 16px; color: #666; line-height: 1.6;">
                Nous avons remarqué que votre inscription au stage n'a pas encore été finalisée. 
                Les places sont limitées, ne manquez pas cette opportunité !
              </p>

              <!-- Stage Details Box -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #fef3c7; border-radius: 8px; margin-bottom: 30px;">
                <tr>
                  <td style="padding: 24px;">
                    <h2 style="margin: 0 0 8px; font-size: 20px; color: #92400e;">
                      ${stage.title}
                    </h2>
                    ${stage.subtitle ? `<p style="margin: 0 0 16px; font-size: 14px; color: #78350f;">${stage.subtitle}</p>` : ''}
                    <p style="margin: 0; font-size: 18px; font-weight: 600; color: #92400e;">
                      ${priceDisplay}
                    </p>
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td style="text-align: center; padding-bottom: 20px;">
                    <a href="${checkoutUrl}" style="display: inline-block; background: linear-gradient(135deg, #0f766e 0%, #14b8a6 100%); color: #ffffff; text-decoration: none; padding: 16px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                      Finaliser mon inscription
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 20px 0 0; font-size: 14px; color: #666; line-height: 1.6;">
                Si vous avez des questions ou rencontrez des difficultés pour finaliser votre paiement, 
                n'hésitez pas à nous contacter à 
                <a href="mailto:contact@weid.education" style="color: #0f766e;">contact@weid.education</a>.
              </p>

              <p style="margin: 20px 0 0; font-size: 14px; color: #666;">
                À très bientôt,<br>
                <strong>L'équipe WEID Prépa</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8f9fa; padding: 24px 40px; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #999;">
                WEID Prépa - Formation d'excellence
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
      `;

      try {
        const { data: emailResult, error: emailError } = await resend.emails.send({
          from: "WeiD <contact@weid.education>",
          to: [contact.email],
          subject: `⏳ Finalisez votre inscription - ${stage.title}`,
          html: emailHtml,
        });

        if (emailError) {
          console.error(`Failed to send reminder to ${contact.email}:`, emailError);
          results.push({ enrollmentId: enrollment.id, success: false, error: emailError.message });
        } else {
          console.log(`Reminder sent to ${contact.email}`);
          results.push({ enrollmentId: enrollment.id, success: true, emailId: emailResult?.id });
        }
      } catch (err) {
        console.error(`Error sending to ${contact.email}:`, err);
        results.push({ enrollmentId: enrollment.id, success: false, error: String(err) });
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        totalProcessed: enrollmentsToRemind.length,
        results 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error processing reminders:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
