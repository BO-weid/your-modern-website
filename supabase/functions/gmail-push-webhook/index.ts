import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const GMAIL_CLIENT_ID = Deno.env.get("GMAIL_CLIENT_ID")!;
const GMAIL_CLIENT_SECRET = Deno.env.get("GMAIL_CLIENT_SECRET")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PubSubMessage {
  message: {
    data: string;
    messageId: string;
    publishTime: string;
  };
  subscription: string;
}

interface GmailNotification {
  emailAddress: string;
  historyId: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    const body: PubSubMessage = await req.json();
    console.log("Received Pub/Sub notification:", JSON.stringify(body));

    // Decode the base64 message data
    const decodedData = atob(body.message.data);
    const notification: GmailNotification = JSON.parse(decodedData);
    console.log("Gmail notification:", notification);

    const { emailAddress, historyId } = notification;

    // Find the Gmail token for this email
    const { data: tokenData, error: tokenError } = await supabase
      .from("gmail_oauth_tokens")
      .select("*")
      .eq("email", emailAddress)
      .eq("is_active", true)
      .single();

    if (tokenError || !tokenData) {
      console.log("No active token found for email:", emailAddress);
      return new Response(JSON.stringify({ status: "no_token" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Found token for user:", tokenData.user_id);

    // Refresh token if expired
    let accessToken = tokenData.access_token;
    if (new Date(tokenData.token_expiry) <= new Date()) {
      console.log("Token expired, refreshing...");
      const refreshResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: GMAIL_CLIENT_ID,
          client_secret: GMAIL_CLIENT_SECRET,
          refresh_token: tokenData.refresh_token,
          grant_type: "refresh_token",
        }),
      });

      if (!refreshResponse.ok) {
        console.error("Token refresh failed:", await refreshResponse.text());
        return new Response(JSON.stringify({ status: "refresh_failed" }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const newTokens = await refreshResponse.json();
      accessToken = newTokens.access_token;
      
      // Update token in database
      await supabase
        .from("gmail_oauth_tokens")
        .update({
          access_token: accessToken,
          token_expiry: new Date(Date.now() + newTokens.expires_in * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", tokenData.id);
      
      console.log("Token refreshed successfully");
    }

    // Get history since last known historyId
    const startHistoryId = tokenData.history_id || historyId;
    console.log("Fetching history from:", startHistoryId);

    const historyResponse = await fetch(
      `https://www.googleapis.com/gmail/v1/users/me/history?startHistoryId=${startHistoryId}&historyTypes=messageAdded&labelId=INBOX`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (!historyResponse.ok) {
      const errorText = await historyResponse.text();
      console.error("History fetch failed:", errorText);
      // If history is too old, we need to reset
      if (historyResponse.status === 404) {
        console.log("History too old, updating historyId");
        await supabase
          .from("gmail_oauth_tokens")
          .update({ history_id: historyId })
          .eq("id", tokenData.id);
      }
      return new Response(JSON.stringify({ status: "history_error" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const historyData = await historyResponse.json();
    console.log("History data:", JSON.stringify(historyData));

    // Process new messages
    const messageIds = new Set<string>();
    if (historyData.history) {
      for (const item of historyData.history) {
        if (item.messagesAdded) {
          for (const msg of item.messagesAdded) {
            messageIds.add(msg.message.id);
          }
        }
      }
    }

    console.log("New message IDs:", Array.from(messageIds));

    // Fetch and store each new message
    for (const messageId of messageIds) {
      // Check if we already have this message
      const { data: existing } = await supabase
        .from("inbox_emails")
        .select("id")
        .eq("gmail_message_id", messageId)
        .single();

      if (existing) {
        console.log("Message already exists:", messageId);
        continue;
      }

      // Fetch message details
      const messageResponse = await fetch(
        `https://www.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=full`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!messageResponse.ok) {
        console.error("Failed to fetch message:", messageId);
        continue;
      }

      const message = await messageResponse.json();
      console.log("Processing message:", messageId);

      // Extract headers
      const headers = message.payload.headers;
      const getHeader = (name: string) => 
        headers.find((h: { name: string; value: string }) => 
          h.name.toLowerCase() === name.toLowerCase()
        )?.value || null;

      const fromHeader = getHeader("From");
      const toHeader = getHeader("To");
      const subject = getHeader("Subject");
      const dateHeader = getHeader("Date");

      // Parse From header
      let fromEmail = "";
      let fromName: string | null = null;
      if (fromHeader) {
        const match = fromHeader.match(/^(?:"?(.+?)"?\s)?<?([^<>]+@[^<>]+)>?$/);
        if (match) {
          fromName = match[1] || null;
          fromEmail = match[2];
        } else {
          fromEmail = fromHeader;
        }
      }

      // Extract body
      let bodyText: string | null = null;
      let bodyHtml: string | null = null;

      const extractBody = (payload: any) => {
        if (payload.body?.data) {
          const decoded = atob(payload.body.data.replace(/-/g, '+').replace(/_/g, '/'));
          if (payload.mimeType === "text/plain") {
            bodyText = decoded;
          } else if (payload.mimeType === "text/html") {
            bodyHtml = decoded;
          }
        }
        if (payload.parts) {
          for (const part of payload.parts) {
            extractBody(part);
          }
        }
      };

      extractBody(message.payload);

      // Parse date
      let receivedAt = new Date().toISOString();
      if (dateHeader) {
        try {
          receivedAt = new Date(dateHeader).toISOString();
        } catch (e) {
          console.error("Failed to parse date:", dateHeader);
        }
      }

      // Try to match with a contact
      let contactId: string | null = null;
      if (fromEmail) {
        const { data: contact } = await supabase
          .from("contacts")
          .select("id")
          .eq("email", fromEmail.toLowerCase())
          .single();
        
        if (contact) {
          contactId = contact.id;
          console.log("Matched contact:", contactId);
        }
      }

      // Insert into inbox_emails
      const { error: insertError } = await supabase
        .from("inbox_emails")
        .insert({
          gmail_message_id: messageId,
          from_email: fromEmail,
          from_name: fromName,
          to_email: toHeader || emailAddress,
          recipient_email: emailAddress,
          subject,
          body_text: bodyText,
          body_html: bodyHtml,
          received_at: receivedAt,
          contact_id: contactId,
          status: "unread",
          is_archived: false,
          raw_payload: message,
        });

      if (insertError) {
        console.error("Failed to insert email:", insertError);
      } else {
        console.log("Email inserted successfully:", messageId);
      }
    }

    // Update the history ID
    if (historyData.historyId) {
      await supabase
        .from("gmail_oauth_tokens")
        .update({ 
          history_id: historyData.historyId,
          updated_at: new Date().toISOString(),
        })
        .eq("id", tokenData.id);
    }

    return new Response(
      JSON.stringify({ status: "ok", processed: messageIds.size }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error processing Gmail push notification:", error);
    return new Response(
      JSON.stringify({ error: String(error) }),
      {
        status: 200, // Return 200 to avoid Pub/Sub retries
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});