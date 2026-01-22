import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Production domain - ALWAYS use this for all links
const PRODUCTION_DOMAIN = "https://weid.education";

interface AdminUser {
  user_id: string;
  email: string;
  full_name: string | null;
}

interface EmailResult {
  email: string;
  status: "sent" | "failed";
  error?: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    // Get authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify the caller is an admin
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: isAdmin, error: adminError } = await userClient.rpc("is_admin");
    if (adminError || !isAdmin) {
      console.error("Admin check failed:", adminError);
      return new Response(
        JSON.stringify({ error: "Unauthorized - Admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create admin client for privileged operations
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch all admins
    const { data: adminRoles, error: rolesError } = await adminClient
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");

    if (rolesError) {
      throw new Error(`Failed to fetch admin roles: ${rolesError.message}`);
    }

    if (!adminRoles || adminRoles.length === 0) {
      return new Response(
        JSON.stringify({ success: true, total: 0, sent: 0, failed: 0, details: [] }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch profile info for each admin
    const admins: AdminUser[] = [];
    for (const role of adminRoles) {
      const { data: profile } = await adminClient
        .from("profiles")
        .select("email, full_name")
        .eq("user_id", role.user_id)
        .single();

      if (profile?.email) {
        admins.push({
          user_id: role.user_id,
          email: profile.email,
          full_name: profile.full_name,
        });
      }
    }

    console.log(`Found ${admins.length} admins to send reset emails to`);

    const results: EmailResult[] = [];
    const redirectTo = `${PRODUCTION_DOMAIN}/admin/update-password`;

    // Send reset email to each admin
    for (const admin of admins) {
      try {
        // Generate password recovery link
        const { data: linkData, error: linkError } = await adminClient.auth.admin.generateLink({
          type: "recovery",
          email: admin.email,
          options: {
            redirectTo: redirectTo,
          },
        });

        if (linkError) {
          console.error(`Failed to generate link for ${admin.email}:`, linkError);
          results.push({ email: admin.email, status: "failed", error: linkError.message });
          continue;
        }

        let recoveryLink = linkData.properties?.action_link;
        if (!recoveryLink) {
          console.error(`No recovery link generated for ${admin.email}`);
          results.push({ email: admin.email, status: "failed", error: "No recovery link generated" });
          continue;
        }

        // Fix the recovery link to use the correct Supabase URL structure
        try {
          const url = new URL(recoveryLink);
          const token = url.searchParams.get('token');
          const type = url.searchParams.get('type');
          
          if (token && type) {
            // Construct the proper Supabase verification URL
            const supabaseAuthUrl = `${supabaseUrl}/auth/v1/verify`;
            const properUrl = new URL(supabaseAuthUrl);
            properUrl.searchParams.set('token', token);
            properUrl.searchParams.set('type', type);
            properUrl.searchParams.set('redirect_to', redirectTo);
            recoveryLink = properUrl.toString();
            console.log(`Fixed recovery link for ${admin.email}`);
          }
        } catch (urlError) {
          console.log(`Using original recovery link for ${admin.email}, URL parsing failed:`, urlError);
        }

        // Get first name for personalization
        const firstName = admin.full_name?.split(" ")[0] || "Administrateur";

        // Send email via Resend API
        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "WeiD Éducation <contact@weid.education>",
            to: [admin.email],
            subject: "Réinitialisation de votre mot de passe administrateur - WeiD",
            html: `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f4f4f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f5; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); padding: 40px 40px 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">WeiD Éducation</h1>
              <p style="color: rgba(255,255,255,0.8); margin: 10px 0 0; font-size: 14px;">Espace Administrateur</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              <h2 style="color: #1a1a2e; margin: 0 0 20px; font-size: 22px;">Bonjour ${firstName},</h2>
              
              <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                Une demande de réinitialisation de mot de passe a été effectuée pour votre compte administrateur sur le site WeiD Éducation.
              </p>
              
              <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 30px;">
                Pour des raisons de sécurité, nous vous demandons de créer un nouveau mot de passe en cliquant sur le bouton ci-dessous :
              </p>
              
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${recoveryLink}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 14px rgba(102, 126, 234, 0.4);">
                      Réinitialiser mon mot de passe
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="color: #718096; font-size: 14px; line-height: 1.6; margin: 30px 0 0;">
                <strong>⏰ Ce lien expire dans 24 heures.</strong>
              </p>
              
              <p style="color: #718096; font-size: 14px; line-height: 1.6; margin: 15px 0 0;">
                Si vous n'avez pas demandé cette réinitialisation, vous pouvez ignorer cet email. Votre mot de passe actuel restera inchangé.
              </p>
              
              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">
              
              <p style="color: #a0aec0; font-size: 12px; line-height: 1.5; margin: 0;">
                Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
                <a href="${recoveryLink}" style="color: #667eea; word-break: break-all;">${recoveryLink}</a>
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f7fafc; padding: 25px 40px; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="color: #a0aec0; font-size: 12px; margin: 0;">
                © ${new Date().getFullYear()} WeiD Éducation - Tous droits réservés<br>
                Cet email a été envoyé automatiquement, merci de ne pas y répondre.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
          `,
          }),
        });

        if (!emailResponse.ok) {
          const errorData = await emailResponse.json();
          console.error(`Failed to send email to ${admin.email}:`, errorData);
          results.push({ email: admin.email, status: "failed", error: JSON.stringify(errorData) });
        } else {
          console.log(`Reset email sent to ${admin.email}`);
          results.push({ email: admin.email, status: "sent" });
        }
      } catch (error: unknown) {
        console.error(`Error processing ${admin.email}:`, error);
        const errorMsg = error instanceof Error ? error.message : "Unknown error";
        results.push({ email: admin.email, status: "failed", error: errorMsg });
      }
    }

    const sent = results.filter((r) => r.status === "sent").length;
    const failed = results.filter((r) => r.status === "failed").length;

    console.log(`Reset emails: ${sent} sent, ${failed} failed out of ${results.length} total`);

    return new Response(
      JSON.stringify({
        success: true,
        total: results.length,
        sent,
        failed,
        details: results,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error in reset-all-admin-passwords:", error);
    const errorMsg = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMsg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
