import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ManualReminderRequest {
  emailEventId: string;
  customSubject?: string;
  customMessage?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { emailEventId, customSubject, customMessage }: ManualReminderRequest = await req.json();

    if (!emailEventId) {
      return new Response(
        JSON.stringify({ error: "emailEventId is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Sending manual reminder for email event:", emailEventId);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch the original email event with contact info
    const { data: emailEvent, error: fetchError } = await supabase
      .from("email_events")
      .select(`
        id,
        contact_id,
        email_type,
        program,
        subject,
        recipient_email,
        contacts (
          id,
          first_name,
          last_name,
          email
        )
      `)
      .eq("id", emailEventId)
      .single();

    if (fetchError || !emailEvent) {
      console.error("Error fetching email event:", fetchError);
      return new Response(
        JSON.stringify({ error: "Email event not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const contact = emailEvent.contacts as any;
    const firstName = contact?.first_name || "Bonjour";
    const recipientEmail = contact?.email || emailEvent.recipient_email;

    if (!recipientEmail) {
      return new Response(
        JSON.stringify({ error: "No recipient email found" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const subject = customSubject || `Relance : ${emailEvent.subject || "Information WeiD"}`;
    const message = customMessage || `Nous souhaitions nous assurer que vous aviez bien reçu notre précédent email. N'hésitez pas à nous contacter pour toute question.`;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .logo { font-size: 28px; font-weight: bold; color: #1a1a1a; }
          h1 { color: #1a1a1a; font-size: 24px; margin-bottom: 20px; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 8px; margin-bottom: 30px; }
          .cta { text-align: center; margin: 30px 0; }
          .button { background: #c9a227; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block; }
          .footer { text-align: center; color: #666; font-size: 14px; margin-top: 40px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">WeiD</div>
          </div>
          <h1>Bonjour ${firstName},</h1>
          <div class="content">
            <p>${message}</p>
          </div>
          <div class="cta">
            <a href="https://weid.education/contact" class="button">Nous contacter</a>
          </div>
          <p>À très bientôt,</p>
          <p><strong>L'équipe WeiD</strong></p>
          <div class="footer">
            <p>WeiD - L'excellence par l'accompagnement</p>
            <p>Château de Vaugrigneuse, 91640 Vaugrigneuse</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send email
    const emailResponse = await resend.emails.send({
      from: "WeiD <contact@weid.education>",
      to: [recipientEmail],
      subject: subject,
      html: htmlContent,
    });

    console.log("Manual reminder sent:", emailResponse);

    // Record the reminder
    const { error: reminderError } = await supabase
      .from("email_reminders")
      .insert({
        original_email_event_id: emailEventId,
        contact_id: emailEvent.contact_id,
        reminder_type: "manual",
        trigger_reason: "manual_trigger",
        email_type: emailEvent.email_type,
        program: emailEvent.program,
        status: "sent",
        sent_at: new Date().toISOString(),
        resend_email_id: emailResponse.data?.id || null,
      });

    if (reminderError) {
      console.error("Error recording reminder:", reminderError);
    }

    // Record in email_events
    const { error: emailEventError } = await supabase
      .from("email_events")
      .insert({
        contact_id: emailEvent.contact_id,
        email_type: `${emailEvent.email_type}_reminder_manual`,
        program: emailEvent.program,
        subject: subject,
        recipient_email: recipientEmail,
        resend_email_id: emailResponse.data?.id || null,
        status: "sent",
        sent_at: new Date().toISOString(),
      });

    if (emailEventError) {
      console.error("Error recording email event:", emailEventError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Reminder sent successfully",
        email_id: emailResponse.data?.id,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error sending manual reminder:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
