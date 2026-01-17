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
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const error = url.searchParams.get("error");

    console.log("Gmail OAuth callback received:", { code: !!code, state, error });

    if (error) {
      console.error("OAuth error from Google:", error);
      return Response.redirect(
        `${SUPABASE_URL.replace('.supabase.co', '')}/admin/inbox?error=${encodeURIComponent(error)}`,
        302
      );
    }

    if (!code || !state) {
      console.error("Missing code or state in OAuth callback");
      return Response.redirect(
        `${SUPABASE_URL.replace('.supabase.co', '')}/admin/inbox?error=missing_params`,
        302
      );
    }

    // Parse state to get user_id and redirect_url
    let stateData: { user_id: string; redirect_url: string };
    try {
      stateData = JSON.parse(atob(state));
    } catch (e) {
      console.error("Failed to parse state:", e);
      return Response.redirect(
        `${SUPABASE_URL.replace('.supabase.co', '')}/admin/inbox?error=invalid_state`,
        302
      );
    }

    const { user_id, redirect_url } = stateData;
    console.log("Parsed state:", { user_id, redirect_url });

    // Get the edge function URL for the redirect_uri
    const redirectUri = `${SUPABASE_URL}/functions/v1/gmail-oauth-callback`;

    // DIAGNOSTIC LOGGING - safe partial info only
    const clientIdSuffix = GMAIL_CLIENT_ID ? GMAIL_CLIENT_ID.slice(-12) : "NOT_SET";
    const clientIdLength = GMAIL_CLIENT_ID ? GMAIL_CLIENT_ID.length : 0;
    const hasClientSecret = !!GMAIL_CLIENT_SECRET;
    const clientSecretLength = GMAIL_CLIENT_SECRET ? GMAIL_CLIENT_SECRET.length : 0;
    
    console.log("=== DIAGNOSTIC: OAuth Config ===");
    console.log("Client ID suffix (last 12 chars):", clientIdSuffix);
    console.log("Client ID length:", clientIdLength);
    console.log("Has Client Secret:", hasClientSecret);
    console.log("Client Secret length:", clientSecretLength);
    console.log("Redirect URI used:", redirectUri);
    console.log("================================");

    // Exchange code for tokens
    console.log("Exchanging code for tokens...");
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: GMAIL_CLIENT_ID,
        client_secret: GMAIL_CLIENT_SECRET,
        code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error("Token exchange failed:", errorText);
      
      // Parse error for better debugging
      let errorDetails = "unknown";
      try {
        const errorJson = JSON.parse(errorText);
        errorDetails = `${errorJson.error || ""}:${errorJson.error_description || ""}`;
      } catch {
        errorDetails = errorText.substring(0, 100);
      }
      
      // Return more detailed error to frontend
      const encodedDetails = encodeURIComponent(errorDetails);
      return Response.redirect(`${redirect_url}?error=token_exchange_failed&details=${encodedDetails}`, 302);
    }

    const tokens = await tokenResponse.json();
    console.log("Tokens received:", { 
      hasAccessToken: !!tokens.access_token, 
      hasRefreshToken: !!tokens.refresh_token,
      expiresIn: tokens.expires_in 
    });

    // Log granted scopes (helps diagnose "metadata only" tokens)
    try {
      const tokenInfoRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(tokens.access_token)}`
      );
      const tokenInfoText = await tokenInfoRes.text();
      console.log("Tokeninfo status:", tokenInfoRes.status);
      // tokeninfo response includes "scope" (space-separated)
      console.log("Token scopes:", tokenInfoText);
    } catch (e) {
      console.warn("Failed to fetch tokeninfo:", String(e));
    }

    // Get user's email from Gmail API
    console.log("Fetching user email from Gmail API...");
    const profileResponse = await fetch(
      "https://www.googleapis.com/gmail/v1/users/me/profile",
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      }
    );

    if (!profileResponse.ok) {
      const errorText = await profileResponse.text();
      console.error("Failed to get Gmail profile:", errorText);
      return Response.redirect(`${redirect_url}?error=profile_fetch_failed`, 302);
    }

    const profile = await profileResponse.json();
    const gmailEmail = profile.emailAddress;
    console.log("Gmail email:", gmailEmail);

    // Create Supabase client with service role
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Calculate token expiry
    const tokenExpiry = new Date(Date.now() + tokens.expires_in * 1000).toISOString();

    // Upsert the OAuth tokens
    console.log("Saving tokens to database...");
    const { error: upsertError } = await supabase
      .from("gmail_oauth_tokens")
      .upsert({
        user_id,
        email: gmailEmail,
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        token_expiry: tokenExpiry,
        is_active: true,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: "user_id",
      });

    if (upsertError) {
      console.error("Failed to save tokens:", upsertError);
      return Response.redirect(`${redirect_url}?error=save_tokens_failed`, 302);
    }

    // Set up Gmail push notifications (Watch)
    console.log("Setting up Gmail watch...");
    const watchResponse = await fetch(
      "https://www.googleapis.com/gmail/v1/users/me/watch",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokens.access_token}`,
          "Content-Type": "application/json",
        },
            body: JSON.stringify({
              topicName: "projects/weid-gmail-sync/topics/gmail-push",
              labelIds: ["INBOX"],
            }),
      }
    );

    if (watchResponse.ok) {
      const watchData = await watchResponse.json();
      console.log("Watch set up successfully:", watchData);
      
      // Update with watch info
      const watchExpiration = new Date(parseInt(watchData.expiration)).toISOString();
      await supabase
        .from("gmail_oauth_tokens")
        .update({
          history_id: watchData.historyId,
          watch_expiration: watchExpiration,
        })
        .eq("user_id", user_id);
    } else {
      const watchError = await watchResponse.text();
      console.error("Watch setup failed (continuing anyway):", watchError);
      // Don't fail the whole flow if watch fails - it can be set up later
    }

    console.log("OAuth flow completed successfully");
    return Response.redirect(`${redirect_url}?connected=true&email=${encodeURIComponent(gmailEmail)}`, 302);
  } catch (error) {
    console.error("Unexpected error in Gmail OAuth callback:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});