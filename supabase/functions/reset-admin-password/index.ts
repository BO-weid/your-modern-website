import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Production domain - ALWAYS use this for all links
const PRODUCTION_DOMAIN = "https://weid.education";

interface ResetPasswordRequest {
  userId: string;
  email: string;
  fullName?: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authorization required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create user client to verify caller is admin
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // Verify caller is admin
    const { data: isAdmin, error: adminError } = await userClient.rpc("is_admin");
    if (adminError || !isAdmin) {
      console.error("Admin check failed:", adminError);
      return new Response(
        JSON.stringify({ error: "Admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse request body
    const { userId, email, fullName }: ResetPasswordRequest = await req.json();

    if (!userId || !email) {
      return new Response(
        JSON.stringify({ error: "userId and email are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Resetting password for user: ${email} (${userId})`);

    // Create admin client
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Generate recovery link with proper redirect
    const redirectTo = `${PRODUCTION_DOMAIN}/admin/update-password`;
    const { data: linkData, error: linkError } = await adminClient.auth.admin.generateLink({
      type: "recovery",
      email: email,
      options: {
        redirectTo: redirectTo,
      },
    });

    if (linkError) {
      console.error("Error generating recovery link:", linkError);
      return new Response(
        JSON.stringify({ error: `Failed to generate recovery link: ${linkError.message}` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get the action link and fix the domain
    let recoveryLink = linkData.properties?.action_link;
    if (!recoveryLink) {
      return new Response(
        JSON.stringify({ error: "No recovery link generated" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fix the recovery link to use the correct Supabase URL structure
    // The generated link might have localhost, we need to construct it correctly
    // Extract the token and type from the generated link and rebuild with production domain
    try {
      const url = new URL(recoveryLink);
      const token = url.searchParams.get('token');
      const type = url.searchParams.get('type');
      
      if (token && type) {
        // Construct the proper Supabase verification URL
        // Format: {SUPABASE_URL}/auth/v1/verify?token=...&type=...&redirect_to=...
        const supabaseAuthUrl = `${supabaseUrl}/auth/v1/verify`;
        const properUrl = new URL(supabaseAuthUrl);
        properUrl.searchParams.set('token', token);
        properUrl.searchParams.set('type', type);
        properUrl.searchParams.set('redirect_to', redirectTo);
        recoveryLink = properUrl.toString();
        console.log("Fixed recovery link constructed");
      }
    } catch (urlError) {
      console.log("Using original recovery link, URL parsing failed:", urlError);
      // Keep the original link if parsing fails
    }

    console.log(`Recovery link generated for ${email}`);

    // Send email via Resend
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      return new Response(
        JSON.stringify({ error: "RESEND_API_KEY not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const firstName = fullName ? fullName.split(" ")[0] : "Administrateur";

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f4f5; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; padding: 40px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #18181b; font-size: 24px; margin: 0;">WeiD Administration</h1>
          </div>
          
          <p style="color: #3f3f46; font-size: 16px; line-height: 1.6;">
            Bonjour ${firstName},
          </p>
          
          <p style="color: #3f3f46; font-size: 16px; line-height: 1.6;">
            Une demande de réinitialisation de mot de passe a été effectuée pour votre compte administrateur.
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${recoveryLink}" style="background-color: #eab308; color: #18181b; padding: 12px 30px; border-radius: 6px; text-decoration: none; font-weight: 600; display: inline-block;">
              Réinitialiser mon mot de passe
            </a>
          </div>
          
          <p style="color: #71717a; font-size: 14px; line-height: 1.6;">
            Ce lien expire dans 1 heure. Si vous n'avez pas demandé cette réinitialisation, vous pouvez ignorer cet email.
          </p>
          
          <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 30px 0;">
          
          <p style="color: #a1a1aa; font-size: 12px; text-align: center;">
            © ${new Date().getFullYear()} WeiD Education - Cet email a été envoyé automatiquement
          </p>
        </div>
      </body>
      </html>
    `;

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "WeiD Admin <noreply@weid.education>",
        to: [email],
        subject: "Réinitialisation de votre mot de passe - WeiD Admin",
        html: emailHtml,
      }),
    });

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text();
      console.error("Resend error:", errorText);
      return new Response(
        JSON.stringify({ error: `Failed to send email: ${errorText}` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Password reset email sent to ${email}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Email de réinitialisation envoyé à ${email}` 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    console.error("Error in reset-admin-password:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
