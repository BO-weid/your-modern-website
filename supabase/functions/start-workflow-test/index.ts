import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { workflow_id, email, first_name, last_name, force_restart } = await req.json();

    if (!workflow_id || !email) {
      return new Response(JSON.stringify({ error: "workflow_id and email required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const normEmail = String(email).trim().toLowerCase();

    // Find or create contact
    let { data: contact } = await supabase
      .from("contacts")
      .select("*")
      .eq("email", normEmail)
      .maybeSingle();

    if (!contact) {
      const { data: created, error: createErr } = await supabase
        .from("contacts")
        .insert({
          email: normEmail,
          first_name: first_name || "Test",
          last_name: last_name || "Workflow",
          source: "workflow_test",
          status: "new",
          tags: ["workflow_test"],
        })
        .select()
        .single();
      if (createErr) throw createErr;
      contact = created;
    }

    // Check for existing active execution
    const { data: existing } = await supabase
      .from("email_workflow_executions")
      .select("*")
      .eq("workflow_id", workflow_id)
      .eq("contact_id", contact.id)
      .in("status", ["running", "waiting"])
      .maybeSingle();

    let executionId: string;

    if (existing && !force_restart) {
      return new Response(
        JSON.stringify({
          execution_id: existing.id,
          contact_id: contact.id,
          message: "Une exécution active existe déjà pour ce contact. Utilise force_restart pour la remplacer.",
          existing: true,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (existing && force_restart) {
      await supabase
        .from("email_workflow_executions")
        .update({ status: "cancelled", completed_at: new Date().toISOString() })
        .eq("id", existing.id);
    }

    const { data: execution, error: execErr } = await supabase
      .from("email_workflow_executions")
      .insert({
        workflow_id,
        contact_id: contact.id,
        status: "running",
        context: { test_run: true, started_by: "admin_test_button" },
      })
      .select()
      .single();

    if (execErr) throw execErr;
    executionId = execution.id;

    // Kick off execution
    const resp = await fetch(`${supabaseUrl}/functions/v1/execute-workflow-step`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({ execution_id: executionId }),
    });
    const stepResult = await resp.json().catch(() => ({}));

    return new Response(
      JSON.stringify({
        execution_id: executionId,
        contact_id: contact.id,
        email: normEmail,
        step_result: stepResult,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e: any) {
    console.error("start-workflow-test error", e);
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
