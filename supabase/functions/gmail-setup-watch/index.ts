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

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    console.log("Starting Gmail watch renewal for all active accounts...");

    // Get all active Gmail tokens
    const { data: tokens, error: tokensError } = await supabase
      .from("gmail_oauth_tokens")
      .select("*")
      .eq("is_active", true);

    if (tokensError) {
      console.error("Failed to fetch tokens:", tokensError);
      throw tokensError;
    }

    console.log(`Found ${tokens?.length || 0} active Gmail accounts`);

    const results = [];

    for (const tokenData of tokens || []) {
      try {
        console.log(`Processing account: ${tokenData.email}`);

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
            console.error(`Token refresh failed for ${tokenData.email}:`, await refreshResponse.text());
            results.push({ email: tokenData.email, status: "refresh_failed" });
            continue;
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
        }

        // Set up Gmail watch
        console.log(`Setting up watch for ${tokenData.email}...`);
        const watchResponse = await fetch(
          "https://www.googleapis.com/gmail/v1/users/me/watch",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              topicName: "projects/weid-gmail-sync/topics/gmail-push",
              labelIds: ["INBOX"],
            }),
          }
        );

        if (!watchResponse.ok) {
          const errorText = await watchResponse.text();
          console.error(`Watch setup failed for ${tokenData.email}:`, errorText);
          results.push({ email: tokenData.email, status: "watch_failed", error: errorText });
          continue;
        }

        const watchData = await watchResponse.json();
        console.log(`Watch renewed for ${tokenData.email}:`, watchData);

        // Update watch info
        const watchExpiration = new Date(parseInt(watchData.expiration)).toISOString();
        await supabase
          .from("gmail_oauth_tokens")
          .update({
            history_id: watchData.historyId,
            watch_expiration: watchExpiration,
            updated_at: new Date().toISOString(),
          })
          .eq("id", tokenData.id);

        results.push({ 
          email: tokenData.email, 
          status: "success", 
          watch_expiration: watchExpiration 
        });
      } catch (error) {
        console.error(`Error processing ${tokenData.email}:`, error);
        results.push({ email: tokenData.email, status: "error", error: String(error) });
      }
    }

    console.log("Watch renewal completed:", results);

    return new Response(
      JSON.stringify({ 
        status: "completed", 
        total: tokens?.length || 0,
        results 
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in gmail-setup-watch:", error);
    return new Response(
      JSON.stringify({ error: String(error) }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});