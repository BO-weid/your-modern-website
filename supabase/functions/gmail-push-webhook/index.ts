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

interface AttachmentMeta {
  filename: string;
  mimeType: string;
  size: number;
  attachmentId: string;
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

      // Fetch message details (prefer FULL for body; fallback to METADATA if token is metadata-only)
      const fullUrl = `https://www.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=full`;
      let messageResponse = await fetch(fullUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!messageResponse.ok) {
        const errorText = await messageResponse.text();

        // Fallback: some tokens are granted with gmail.metadata only (FULL forbidden)
        const shouldFallbackToMetadata =
          messageResponse.status === 403 &&
          errorText.includes("Metadata scope doesn't allow format FULL");

        if (shouldFallbackToMetadata) {
          console.warn(
            "FULL format forbidden with metadata-only token; retrying with format=metadata for message:",
            messageId
          );
          const metaUrl = `https://www.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=metadata`;
          messageResponse = await fetch(metaUrl, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
        } else {
          console.error(
            "Failed to fetch message:",
            messageId,
            "Status:",
            messageResponse.status,
            "Error:",
            errorText
          );
          continue;
        }
      }

      if (!messageResponse.ok) {
        const errorText = await messageResponse.text();
        console.error(
          "Failed to fetch message after fallback:",
          messageId,
          "Status:",
          messageResponse.status,
          "Error:",
          errorText
        );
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
      const messageIdHeader = getHeader("Message-ID");
      const inReplyToHeader = getHeader("In-Reply-To");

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

      // Extract body AND attachments
      let bodyText: string | null = null;
      let bodyHtml: string | null = null;
      const attachments: AttachmentMeta[] = [];

      const extractBodyAndAttachments = (payload: any) => {
        if (payload.body?.data) {
          const decoded = atob(payload.body.data.replace(/-/g, '+').replace(/_/g, '/'));
          if (payload.mimeType === "text/plain" && !bodyText) {
            bodyText = decoded;
          } else if (payload.mimeType === "text/html" && !bodyHtml) {
            bodyHtml = decoded;
          }
        }
        // Detect attachments
        if (payload.body?.attachmentId && payload.filename) {
          attachments.push({
            filename: payload.filename,
            mimeType: payload.mimeType || 'application/octet-stream',
            size: payload.body.size || 0,
            attachmentId: payload.body.attachmentId,
          });
        }
        if (payload.parts) {
          for (const part of payload.parts) {
            extractBodyAndAttachments(part);
          }
        }
      };

      extractBodyAndAttachments(message.payload);

      // Parse date
      let receivedAt = new Date().toISOString();
      if (dateHeader) {
        try {
          receivedAt = new Date(dateHeader).toISOString();
        } catch (e) {
          console.error("Failed to parse date:", dateHeader);
        }
      }

      // Try to match with a contact that has candidatures or interactions
      let contactId: string | null = null;
      if (fromEmail) {
        const { data: contact } = await supabase
          .from("contacts")
          .select("id")
          .ilike("email", fromEmail)
          .single();
        
        if (contact) {
          // Check if this contact has any candidatures
          const { data: candidatures } = await supabase
            .from("candidatures")
            .select("id")
            .eq("contact_id", contact.id)
            .limit(1);
          
          // Check if this contact has any interactions
          const { data: interactions } = await supabase
            .from("interactions")
            .select("id")
            .eq("contact_id", contact.id)
            .limit(1);
          
          const hasCandidature = candidatures && candidatures.length > 0;
          const hasInteraction = interactions && interactions.length > 0;
          
          if (hasCandidature || hasInteraction) {
            contactId = contact.id;
            console.log("Matched contact with candidature/interaction:", contactId);
          } else {
            console.log("Contact found but no candidature/interaction, skipping email:", fromEmail);
            continue; // Skip this email - contact has no candidature or interaction
          }
        } else {
          console.log("No contact found for email, skipping:", fromEmail);
          continue; // Skip this email - no matching contact
        }
      } else {
        console.log("No from email, skipping message");
        continue; // Skip if no from email
      }

      // Auto-link candidature if exactly one active
      let candidatureId: string | null = null;
      if (contactId) {
        const { data: cands } = await supabase
          .from("candidatures")
          .select("id")
          .eq("contact_id", contactId)
          .in("status", ["new", "in_review", "accepted", "waitlisted"])
          .order("created_at", { ascending: false })
          .limit(2);

        if (cands && cands.length === 1) {
          candidatureId = cands[0].id;
          console.log("Auto-linked to candidature:", candidatureId);
        }
      }

      // Insert into inbox_emails (only for contacts with candidatures/interactions)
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
          candidature_id: candidatureId,
          status: "unread",
          is_archived: false,
          direction: "incoming",
          thread_id: message.threadId || null,
          in_reply_to: inReplyToHeader || null,
          attachments: attachments.length > 0 ? JSON.stringify(attachments) : '[]',
          gmail_labels: message.labelIds ? JSON.stringify(message.labelIds.map((id: string) => ({ id }))) : '[]',
          raw_payload: message,
        });

      if (insertError) {
        console.error("Failed to insert email:", insertError);
      } else {
        console.log(`Email inserted: ${messageId} (${attachments.length} attachments, candidature: ${candidatureId || 'none'}, labels: ${message.labelIds?.length || 0})`);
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