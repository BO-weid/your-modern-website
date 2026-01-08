import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log("Processing workflow delays...");

    // Find all executions that are waiting and have passed their next_execution_at time
    const { data: executions, error: fetchError } = await supabase
      .from("email_workflow_executions")
      .select("*")
      .eq("status", "waiting")
      .lte("next_execution_at", new Date().toISOString());

    if (fetchError) {
      console.error("Error fetching executions:", fetchError);
      return new Response(
        JSON.stringify({ error: fetchError.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Found ${executions?.length || 0} executions ready to continue`);

    const results: { id: string; status: string; error?: string }[] = [];

    for (const execution of executions || []) {
      try {
        // Check if this was waiting for a condition (email open/click) with timeout
        const waitingFor = execution.context?.waitingFor;
        
        if (waitingFor === "email_opened" || waitingFor === "email_clicked") {
          // Timeout reached - condition was not met, take the "no" branch
          console.log(`Execution ${execution.id} timed out waiting for ${waitingFor}`);
          
          // Get the current condition node
          const { data: currentNode } = await supabase
            .from("email_workflow_nodes")
            .select("*")
            .eq("id", execution.current_node_id)
            .single();

          if (currentNode) {
            // Find the "no" branch
            const { data: noNode } = await supabase
              .from("email_workflow_nodes")
              .select("*")
              .eq("parent_node_id", currentNode.id)
              .eq("branch_type", "no")
              .single();

            if (noNode) {
              // Update execution to continue with "no" branch
              await supabase
                .from("email_workflow_executions")
                .update({
                  status: "running",
                  current_node_id: noNode.id,
                  next_execution_at: null,
                  context: { ...execution.context, waitingFor: null, conditionTimedOut: true },
                  updated_at: new Date().toISOString(),
                })
                .eq("id", execution.id);

              // Trigger the next step
              const response = await fetch(`${supabaseUrl}/functions/v1/execute-workflow-step`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${supabaseServiceKey}`,
                },
                body: JSON.stringify({ execution_id: execution.id }),
              });

              const result = await response.json();
              results.push({ id: execution.id, status: "continued_no_branch", ...result });
            } else {
              // No "no" branch found, complete the execution
              await supabase
                .from("email_workflow_executions")
                .update({
                  status: "completed",
                  completed_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                })
                .eq("id", execution.id);
              results.push({ id: execution.id, status: "completed_no_branch" });
            }
          }
        } else {
          // This was a delay node - continue execution
          console.log(`Execution ${execution.id} delay completed, continuing...`);
          
          // Set status back to running and trigger next step
          await supabase
            .from("email_workflow_executions")
            .update({
              status: "running",
              next_execution_at: null,
              context: { ...execution.context, delayCompleted: true },
              updated_at: new Date().toISOString(),
            })
            .eq("id", execution.id);

          // Move to next node after delay
          const { data: currentNode } = await supabase
            .from("email_workflow_nodes")
            .select("*")
            .eq("id", execution.current_node_id)
            .single();

          if (currentNode) {
            // Find next node
            const { data: allNodes } = await supabase
              .from("email_workflow_nodes")
              .select("*")
              .eq("workflow_id", execution.workflow_id)
              .order("sort_order", { ascending: true });

            const nextNode = allNodes?.find(
              (n: any) => n.parent_node_id === currentNode.id && !n.branch_type
            );

            if (nextNode) {
              await supabase
                .from("email_workflow_executions")
                .update({
                  current_node_id: nextNode.id,
                  updated_at: new Date().toISOString(),
                })
                .eq("id", execution.id);
            }
          }

          // Trigger the next step
          const response = await fetch(`${supabaseUrl}/functions/v1/execute-workflow-step`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${supabaseServiceKey}`,
            },
            body: JSON.stringify({ execution_id: execution.id }),
          });

          const result = await response.json();
          results.push({ id: execution.id, status: "continued", ...result });
        }
      } catch (execError: any) {
        console.error(`Error processing execution ${execution.id}:`, execError);
        results.push({ id: execution.id, status: "error", error: execError.message });
      }
    }

    console.log("Processing complete:", results);

    return new Response(
      JSON.stringify({ 
        processed: results.length, 
        results 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error processing workflow delays:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
