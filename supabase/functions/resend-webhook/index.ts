import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, svix-id, svix-timestamp, svix-signature",
};

// Resend webhook event types
type ResendEventType = 
  | "email.sent"
  | "email.delivered"
  | "email.delivery_delayed"
  | "email.complained"
  | "email.bounced"
  | "email.opened"
  | "email.clicked";

interface ResendWebhookEvent {
  type: ResendEventType;
  created_at: string;
  data: {
    email_id: string;
    from: string;
    to: string[];
    subject: string;
    created_at: string;
    click?: {
      link: string;
      timestamp: string;
      userAgent: string;
      ipAddress: string;
    };
    open?: {
      timestamp: string;
      userAgent: string;
      ipAddress: string;
    };
    bounce?: {
      message: string;
    };
    complaint?: {
      feedback_id: string;
    };
  };
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const event: ResendWebhookEvent = await req.json();
    console.log("Received Resend webhook event:", event.type, event.data.email_id);

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const emailId = event.data.email_id;

    // Find the email event by resend_email_id
    const { data: emailEvent, error: fetchError } = await supabase
      .from("email_events")
      .select("id, open_count, click_count, contact_id")
      .eq("resend_email_id", emailId)
      .single();

    if (fetchError || !emailEvent) {
      console.log("Email event not found for resend_email_id:", emailId);
      // Still return 200 to acknowledge receipt - email might be from before tracking was implemented
      return new Response(
        JSON.stringify({ received: true, message: "Email event not found, but webhook acknowledged" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const now = new Date().toISOString();

    // Process based on event type
    switch (event.type) {
      case "email.delivered": {
        const { error: updateError } = await supabase
          .from("email_events")
          .update({ 
            status: "delivered",
            delivered_at: now 
          })
          .eq("id", emailEvent.id);
        
        if (updateError) console.error("Error updating delivered status:", updateError);
        console.log("Email marked as delivered:", emailEvent.id);
        break;
      }

      case "email.opened": {
        const newOpenCount = (emailEvent.open_count || 0) + 1;
        
        // Update email_events
        const { error: updateError } = await supabase
          .from("email_events")
          .update({ 
            status: "opened",
            opened_at: emailEvent.open_count === 0 ? now : undefined, // Only set first open
            last_opened_at: now,
            open_count: newOpenCount
          })
          .eq("id", emailEvent.id);
        
        if (updateError) console.error("Error updating open status:", updateError);

        // Record in history
        const { error: historyError } = await supabase
          .from("email_open_history")
          .insert({
            email_event_id: emailEvent.id,
            event_type: "open",
            occurred_at: event.data.open?.timestamp || now,
            ip_address: event.data.open?.ipAddress || null,
            user_agent: event.data.open?.userAgent || null,
          });
        
        if (historyError) console.error("Error inserting open history:", historyError);
        console.log("Email open recorded:", emailEvent.id, "Total opens:", newOpenCount);

        // Trigger workflow executions waiting for email open
        await triggerWorkflowsWaitingForEvent(supabase, supabaseUrl, supabaseServiceKey, emailEvent.contact_id, "email.opened", emailEvent.id);
        break;
      }

      case "email.clicked": {
        const newClickCount = (emailEvent.click_count || 0) + 1;
        
        // Update email_events
        const { error: updateError } = await supabase
          .from("email_events")
          .update({ 
            status: "clicked",
            clicked_at: emailEvent.click_count === 0 ? now : undefined, // Only set first click
            last_clicked_at: now,
            click_count: newClickCount
          })
          .eq("id", emailEvent.id);
        
        if (updateError) console.error("Error updating click status:", updateError);

        // Record in history
        const { error: historyError } = await supabase
          .from("email_open_history")
          .insert({
            email_event_id: emailEvent.id,
            event_type: "click",
            occurred_at: event.data.click?.timestamp || now,
            ip_address: event.data.click?.ipAddress || null,
            user_agent: event.data.click?.userAgent || null,
            link_url: event.data.click?.link || null,
          });
        
        if (historyError) console.error("Error inserting click history:", historyError);
        console.log("Email click recorded:", emailEvent.id, "Total clicks:", newClickCount, "Link:", event.data.click?.link);

        // Trigger workflow executions waiting for email click
        await triggerWorkflowsWaitingForEvent(supabase, supabaseUrl, supabaseServiceKey, emailEvent.contact_id, "email.clicked", emailEvent.id);
        break;
      }

      case "email.bounced": {
        const { error: updateError } = await supabase
          .from("email_events")
          .update({ 
            status: "bounced",
            bounced_at: now,
            error_message: event.data.bounce?.message || "Email bounced"
          })
          .eq("id", emailEvent.id);
        
        if (updateError) console.error("Error updating bounce status:", updateError);
        console.log("Email marked as bounced:", emailEvent.id);
        break;
      }

      case "email.complained": {
        const { error: updateError } = await supabase
          .from("email_events")
          .update({ 
            status: "complained",
            complained_at: now,
            error_message: `Spam complaint: ${event.data.complaint?.feedback_id || "unknown"}`
          })
          .eq("id", emailEvent.id);
        
        if (updateError) console.error("Error updating complaint status:", updateError);
        console.log("Email marked as complained:", emailEvent.id);
        break;
      }

      case "email.delivery_delayed": {
        console.log("Email delivery delayed:", emailEvent.id);
        // Don't update status, just log
        break;
      }

      default:
        console.log("Unhandled event type:", event.type);
    }

    return new Response(
      JSON.stringify({ received: true, event_type: event.type }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error processing Resend webhook:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

// Helper function to trigger workflow executions waiting for email events
async function triggerWorkflowsWaitingForEvent(
  supabase: any,
  supabaseUrl: string,
  supabaseServiceKey: string,
  contactId: string,
  eventType: string,
  emailEventId: string
) {
  try {
    const waitingFor = eventType === "email.opened" ? "email_opened" : "email_clicked";
    
    // Find executions waiting for this event for this contact
    const { data: executions, error } = await supabase
      .from("email_workflow_executions")
      .select("id, context")
      .eq("contact_id", contactId)
      .eq("status", "waiting")
      .not("next_execution_at", "is", null);

    if (error) {
      console.error("Error finding waiting executions:", error);
      return;
    }

    // Filter executions that are specifically waiting for this event type
    const matchingExecutions = executions?.filter(
      (exec: any) => exec.context?.waitingFor === waitingFor
    ) || [];

    console.log(`Found ${matchingExecutions.length} executions waiting for ${waitingFor}`);

    for (const execution of matchingExecutions) {
      // Trigger the workflow step with the event info
      const response = await fetch(`${supabaseUrl}/functions/v1/execute-workflow-step`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${supabaseServiceKey}`,
        },
        body: JSON.stringify({
          execution_id: execution.id,
          event_type: eventType,
          email_event_id: emailEventId,
        }),
      });

      const result = await response.json();
      console.log(`Triggered workflow execution ${execution.id}:`, result);
    }
  } catch (error) {
    console.error("Error triggering workflows:", error);
  }
}

serve(handler);
