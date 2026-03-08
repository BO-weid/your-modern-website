import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data = await req.json();
    const { first_name, last_name, email, phone, program, comments, form_source, utm_source, utm_medium, utm_campaign, utm_content, fbclid } = data;

    if (!email || !first_name || !last_name || !program) {
      return new Response(
        JSON.stringify({ error: "Champs obligatoires manquants" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Upsert contact
    const { data: existingContact } = await supabase
      .from("contacts")
      .select("id")
      .eq("email", email.toLowerCase().trim())
      .single();

    let contactId: string;

    if (existingContact) {
      await supabase
        .from("contacts")
        .update({
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          phone: phone || undefined,
          utm_source: utm_source || undefined,
          utm_medium: utm_medium || undefined,
          utm_campaign: utm_campaign || undefined,
          utm_content: utm_content || undefined,
          fbclid: fbclid || undefined,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingContact.id);
      contactId = existingContact.id;
    } else {
      const { data: newContact, error: insertError } = await supabase
        .from("contacts")
        .insert({
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          email: email.toLowerCase().trim(),
          phone: phone || null,
          source: "brochure",
          status: "new",
          utm_source: utm_source || null,
          utm_medium: utm_medium || null,
          utm_campaign: utm_campaign || null,
          utm_content: utm_content || null,
          fbclid: fbclid || null,
          first_interaction_at: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (insertError || !newContact) {
        console.error("Error creating contact:", insertError);
        return new Response(
          JSON.stringify({ error: "Erreur lors de la création du contact" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      contactId = newContact.id;
    }

    // Create partial interaction (submitted_at = null)
    const { data: interaction, error: interactionError } = await supabase
      .from("interactions")
      .insert({
        contact_id: contactId,
        interaction_type: "brochure",
        program,
        form_source: form_source || "website",
        comments: comments || null,
        submitted_at: null,
        utm_source: utm_source || null,
        utm_medium: utm_medium || null,
        utm_campaign: utm_campaign || null,
        utm_content: utm_content || null,
        fbclid: fbclid || null,
      })
      .select("id")
      .single();

    if (interactionError || !interaction) {
      console.error("Error creating partial interaction:", interactionError);
      return new Response(
        JSON.stringify({ error: "Erreur lors de la création de l'interaction" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Partial brochure saved:", { contactId, interactionId: interaction.id });

    return new Response(
      JSON.stringify({ success: true, contact_id: contactId, interaction_id: interaction.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error in save-partial-brochure:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Erreur interne" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
