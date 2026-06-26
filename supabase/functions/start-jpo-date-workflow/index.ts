import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Auth admin only
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await userClient.auth.getUser(authHeader.replace("Bearer ", ""));
    if (!userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const admin = createClient(supabaseUrl, supabaseServiceKey);
    const { data: roleRow } = await admin
      .from("user_roles").select("role")
      .eq("user_id", userData.user.id).eq("role", "admin").maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { workflow_id } = await req.json();
    if (!workflow_id || typeof workflow_id !== "string") {
      return new Response(JSON.stringify({ error: "workflow_id requis" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Charge le workflow
    const { data: workflow, error: wErr } = await admin
      .from("email_workflows")
      .select("id, trigger_type, trigger_jpo_date_id, is_active")
      .eq("id", workflow_id)
      .maybeSingle();
    if (wErr || !workflow) {
      return new Response(JSON.stringify({ error: "Workflow introuvable" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (workflow.trigger_type !== "jpo_date" || !workflow.trigger_jpo_date_id) {
      return new Response(JSON.stringify({ error: "Workflow non configuré pour une JPO précise" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: jpo } = await admin
      .from("jpo_dates")
      .select("id, date_evenement")
      .eq("id", workflow.trigger_jpo_date_id)
      .maybeSingle();
    if (!jpo) {
      return new Response(JSON.stringify({ error: "JPO introuvable" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Trigger node
    const { data: triggerNode } = await admin
      .from("email_workflow_nodes")
      .select("id")
      .eq("workflow_id", workflow.id)
      .eq("node_type", "trigger")
      .maybeSingle();
    if (!triggerNode) {
      return new Response(JSON.stringify({ error: "Nœud déclencheur manquant" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Liste les contacts inscrits à cette JPO
    const { data: interactions, error: iErr } = await admin
      .from("interactions")
      .select("contact_id, contact:contacts(id, email, first_name, last_name)")
      .eq("interaction_type", "jpo")
      .eq("event_date", jpo.date_evenement);
    if (iErr) throw iErr;

    const seen = new Set<string>();
    const uniqueContacts = (interactions || []).filter((i: any) => {
      if (!i.contact_id || seen.has(i.contact_id)) return false;
      seen.add(i.contact_id);
      return true;
    });

    // Exécutions déjà existantes pour ce workflow (anti-doublon)
    const { data: existingExecs } = await admin
      .from("email_workflow_executions")
      .select("contact_id")
      .eq("workflow_id", workflow.id);
    const existingContactIds = new Set((existingExecs || []).map((e: any) => e.contact_id));

    let created = 0;
    let skipped = 0;
    const executeUrl = `${supabaseUrl}/functions/v1/execute-workflow-step`;

    for (const i of uniqueContacts) {
      const c: any = i.contact;
      if (!c) { skipped++; continue; }
      if (existingContactIds.has(c.id)) { skipped++; continue; }

      const { data: execution, error: execErr } = await admin
        .from("email_workflow_executions")
        .insert({
          workflow_id: workflow.id,
          contact_id: c.id,
          current_node_id: triggerNode.id,
          status: "running",
          context: {
            trigger_type: "jpo_date",
            contact_email: c.email,
            contact_name: `${c.first_name || ""} ${c.last_name || ""}`.trim(),
            jpo_date: jpo.date_evenement,
            backfilled: true,
          },
        })
        .select("id")
        .single();

      if (execErr || !execution) {
        console.error("Insert exec error", execErr);
        skipped++;
        continue;
      }
      created++;

      // Fire and forget
      fetch(executeUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${supabaseServiceKey}`,
        },
        body: JSON.stringify({ execution_id: execution.id }),
      }).catch((e) => console.error("execute-workflow-step call failed", e));
    }

    return new Response(
      JSON.stringify({ success: true, created, skipped, total: uniqueContacts.length }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e: any) {
    console.error("start-jpo-date-workflow error", e);
    return new Response(JSON.stringify({ error: e?.message || "Erreur interne" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
