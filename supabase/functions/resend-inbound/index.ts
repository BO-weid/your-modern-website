import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ResendInboundEmail {
  from: string;
  to: string;
  subject: string;
  text?: string;
  html?: string;
  headers?: Record<string, string>;
  attachments?: Array<{
    filename: string;
    content: string;
    content_type: string;
  }>;
}

interface InboundWebhookPayload {
  type: string;
  created_at: string;
  data: ResendInboundEmail;
}

// Parse email address to extract name and email
function parseEmailAddress(emailString: string): { email: string; name: string | null } {
  // Handle format: "Name <email@domain.com>" or just "email@domain.com"
  const match = emailString.match(/^(?:"?([^"]*)"?\s*)?<?([^>]+@[^>]+)>?$/);
  if (match) {
    return {
      name: match[1]?.trim() || null,
      email: match[2].trim().toLowerCase(),
    };
  }
  return {
    name: null,
    email: emailString.trim().toLowerCase(),
  };
}

async function handler(req: Request): Promise<Response> {
  console.log("resend-inbound: Received request", req.method);

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: InboundWebhookPayload = await req.json();
    console.log("resend-inbound: Payload type:", payload.type);
    console.log("resend-inbound: Email from:", payload.data?.from);
    console.log("resend-inbound: Email to:", payload.data?.to);
    console.log("resend-inbound: Subject:", payload.data?.subject);

    // Only process inbound email events
    if (payload.type !== 'email.received') {
      console.log("resend-inbound: Ignoring non-inbound event type:", payload.type);
      return new Response(JSON.stringify({ success: true, ignored: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const emailData = payload.data;
    if (!emailData) {
      console.error("resend-inbound: No email data in payload");
      return new Response(JSON.stringify({ error: 'No email data' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Initialize Supabase client with service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse sender email
    const fromParsed = parseEmailAddress(emailData.from);
    console.log("resend-inbound: Parsed from:", fromParsed);

    // Try to find matching contact by email
    let contactId: string | null = null;
    const { data: contact, error: contactError } = await supabase
      .from('contacts')
      .select('id')
      .ilike('email', fromParsed.email)
      .maybeSingle();

    if (contactError) {
      console.error("resend-inbound: Error finding contact:", contactError);
    } else if (contact) {
      contactId = contact.id;
      console.log("resend-inbound: Found matching contact:", contactId);
    } else {
      console.log("resend-inbound: No matching contact found for:", fromParsed.email);
    }

    // Insert the email into inbox_emails
    const { data: insertedEmail, error: insertError } = await supabase
      .from('inbox_emails')
      .insert({
        from_email: fromParsed.email,
        from_name: fromParsed.name,
        to_email: emailData.to,
        subject: emailData.subject || '(Sans objet)',
        body_text: emailData.text || null,
        body_html: emailData.html || null,
        received_at: payload.created_at || new Date().toISOString(),
        contact_id: contactId,
        status: 'unread',
        raw_payload: payload,
      })
      .select()
      .single();

    if (insertError) {
      console.error("resend-inbound: Error inserting email:", insertError);
      return new Response(JSON.stringify({ error: 'Failed to store email', details: insertError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log("resend-inbound: Email stored successfully with id:", insertedEmail.id);

    return new Response(JSON.stringify({ 
      success: true, 
      email_id: insertedEmail.id,
      contact_matched: !!contactId 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("resend-inbound: Unexpected error:", error);
    return new Response(JSON.stringify({ error: 'Internal server error', details: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
}

serve(handler);
