import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Delay before sending reminder (in hours)
const REMINDER_DELAY_HOURS = 48;

// Email templates for reminders
const REMINDER_TEMPLATES: Record<string, { subject: string; getHtml: (firstName: string, program: string) => string }> = {
  brochure: {
    subject: "Avez-vous pu consulter notre brochure ?",
    getHtml: (firstName, program) => `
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
            <p>Nous vous avons envoyé notre brochure il y a quelques jours. Avez-vous eu l'occasion de la consulter ?</p>
            <p>Si vous avez des questions sur notre programme ou si vous souhaitez en savoir plus, n'hésitez pas à nous contacter.</p>
            <p>Nous serions également ravis de vous accueillir lors de nos prochaines <strong>Journées Portes Ouvertes</strong> pour vous faire découvrir notre campus.</p>
          </div>
          <div class="cta">
            <a href="https://weid.education/portes-ouvertes" class="button">S'inscrire aux Portes Ouvertes</a>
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
    `,
  },
  jpo: {
    subject: "Votre inscription aux Portes Ouvertes WeiD",
    getHtml: (firstName, program) => `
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
            <p>Nous vous avons envoyé la confirmation de votre inscription aux Portes Ouvertes. Avez-vous pu prendre connaissance de toutes les informations ?</p>
            <p>Pour rappel, nous vous accueillerons au <strong>Château de Vaugrigneuse</strong>. N'hésitez pas à venir avec vos questions !</p>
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
    `,
  },
  stage: {
    subject: "Votre inscription au stage WeiD",
    getHtml: (firstName, program) => `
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
            <p>Nous vous avons envoyé la confirmation de votre inscription au stage. Avez-vous des questions ?</p>
            <p>N'hésitez pas à nous contacter pour toute information complémentaire.</p>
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
    `,
  },
};

interface ProcessRemindersRequest {
  dryRun?: boolean;
  emailType?: string; // Optional: only process specific email type
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body: ProcessRemindersRequest = req.method === "POST" ? await req.json() : {};
    const dryRun = body.dryRun || false;
    const emailTypeFilter = body.emailType;

    console.log(`Processing email reminders (dryRun: ${dryRun}, emailType: ${emailTypeFilter || "all"})`);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Calculate threshold time (emails sent more than X hours ago that haven't been opened)
    const thresholdDate = new Date();
    thresholdDate.setHours(thresholdDate.getHours() - REMINDER_DELAY_HOURS);

    // Find emails that need reminders
    let query = supabase
      .from("email_events")
      .select(`
        id,
        contact_id,
        email_type,
        program,
        recipient_email,
        sent_at,
        contacts!inner (
          id,
          first_name,
          email
        )
      `)
      .eq("status", "delivered") // Only delivered, not opened
      .lte("sent_at", thresholdDate.toISOString())
      .is("opened_at", null);

    if (emailTypeFilter) {
      query = query.eq("email_type", emailTypeFilter);
    }

    const { data: eligibleEmails, error: fetchError } = await query;

    if (fetchError) {
      console.error("Error fetching eligible emails:", fetchError);
      throw fetchError;
    }

    console.log(`Found ${eligibleEmails?.length || 0} emails eligible for reminders`);

    // Check which ones don't already have a pending reminder
    const results = {
      processed: 0,
      sent: 0,
      skipped: 0,
      errors: 0,
      details: [] as any[],
    };

    for (const email of eligibleEmails || []) {
      results.processed++;

      // Check if reminder already exists
      const { data: existingReminder } = await supabase
        .from("email_reminders")
        .select("id")
        .eq("original_email_event_id", email.id)
        .in("status", ["pending", "scheduled", "sent"])
        .single();

      if (existingReminder) {
        console.log(`Skipping email ${email.id} - reminder already exists`);
        results.skipped++;
        results.details.push({ email_id: email.id, status: "skipped", reason: "reminder_exists" });
        continue;
      }

      const template = REMINDER_TEMPLATES[email.email_type];
      if (!template) {
        console.log(`Skipping email ${email.id} - no template for type: ${email.email_type}`);
        results.skipped++;
        results.details.push({ email_id: email.id, status: "skipped", reason: "no_template" });
        continue;
      }

      const contact = email.contacts as any;
      const firstName = contact?.first_name || "Bonjour";
      const recipientEmail = contact?.email || email.recipient_email;

      if (!recipientEmail) {
        console.log(`Skipping email ${email.id} - no recipient email`);
        results.skipped++;
        results.details.push({ email_id: email.id, status: "skipped", reason: "no_recipient" });
        continue;
      }

      if (dryRun) {
        console.log(`[DRY RUN] Would send reminder for email ${email.id} to ${recipientEmail}`);
        results.details.push({ email_id: email.id, status: "would_send", recipient: recipientEmail });
        continue;
      }

      try {
        // Send reminder email
        const emailResponse = await resend.emails.send({
          from: "WeiD <contact@weid.education>",
          to: [recipientEmail],
          subject: template.subject,
          html: template.getHtml(firstName, email.program || ""),
        });

        // Record the reminder
        const { error: insertError } = await supabase
          .from("email_reminders")
          .insert({
            original_email_event_id: email.id,
            contact_id: email.contact_id,
            reminder_type: "auto",
            trigger_reason: "no_open_48h",
            email_type: email.email_type,
            program: email.program,
            status: "sent",
            sent_at: new Date().toISOString(),
            resend_email_id: emailResponse.data?.id || null,
          });

        if (insertError) {
          console.error("Error recording reminder:", insertError);
        }

        // Also record in email_events for tracking
        const { error: emailEventError } = await supabase
          .from("email_events")
          .insert({
            contact_id: email.contact_id,
            email_type: `${email.email_type}_reminder`,
            program: email.program,
            subject: template.subject,
            recipient_email: recipientEmail,
            resend_email_id: emailResponse.data?.id || null,
            status: "sent",
            sent_at: new Date().toISOString(),
          });

        if (emailEventError) {
          console.error("Error recording reminder email event:", emailEventError);
        }

        console.log(`Sent reminder for email ${email.id} to ${recipientEmail}`);
        results.sent++;
        results.details.push({ email_id: email.id, status: "sent", recipient: recipientEmail });

      } catch (sendError: any) {
        console.error(`Error sending reminder for email ${email.id}:`, sendError);
        results.errors++;
        results.details.push({ email_id: email.id, status: "error", error: sendError.message });

        // Record failed reminder
        await supabase
          .from("email_reminders")
          .insert({
            original_email_event_id: email.id,
            contact_id: email.contact_id,
            reminder_type: "auto",
            trigger_reason: "no_open_48h",
            email_type: email.email_type,
            program: email.program,
            status: "failed",
            error_message: sendError.message,
          });
      }
    }

    console.log(`Reminder processing complete:`, results);

    return new Response(
      JSON.stringify({
        success: true,
        ...results,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error processing reminders:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
