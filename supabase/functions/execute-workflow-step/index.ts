import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { renderTemplate as renderTpl } from "../_shared/template-renderer.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface WorkflowNode {
  id: string;
  workflow_id: string;
  node_type: string;
  node_data: Record<string, any>;
  parent_node_id: string | null;
  branch_type: string | null;
}

interface WorkflowExecution {
  id: string;
  workflow_id: string;
  contact_id: string;
  current_node_id: string | null;
  status: string;
  context: Record<string, any>;
  next_execution_at: string | null;
}

interface Contact {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  status: string;
  tags: string[] | null;
  programs_interested: string[] | null;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const resend = resendApiKey ? new Resend(resendApiKey) : null;

    const { execution_id, event_type, email_event_id } = await req.json();
    
    console.log("Execute workflow step:", { execution_id, event_type, email_event_id });

    // Fetch the execution
    const { data: execution, error: execError } = await supabase
      .from("email_workflow_executions")
      .select("*")
      .eq("id", execution_id)
      .single();

    if (execError || !execution) {
      console.error("Execution not found:", execError);
      return new Response(
        JSON.stringify({ error: "Execution not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (execution.status !== "running" && execution.status !== "waiting") {
      console.log("Execution not in running/waiting state:", execution.status);
      return new Response(
        JSON.stringify({ message: "Execution not active" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch contact
    const { data: contact, error: contactError } = await supabase
      .from("contacts")
      .select("*")
      .eq("id", execution.contact_id)
      .single();

    if (contactError || !contact) {
      console.error("Contact not found:", contactError);
      await updateExecutionStatus(supabase, execution_id, "error", "Contact not found");
      return new Response(
        JSON.stringify({ error: "Contact not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch all nodes for this workflow
    const { data: nodes, error: nodesError } = await supabase
      .from("email_workflow_nodes")
      .select("*")
      .eq("workflow_id", execution.workflow_id)
      .order("sort_order", { ascending: true });

    if (nodesError || !nodes) {
      console.error("Nodes not found:", nodesError);
      return new Response(
        JSON.stringify({ error: "Nodes not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get current node or find the trigger node if starting
    let currentNode: WorkflowNode | null = null;
    if (execution.current_node_id) {
      currentNode = nodes.find(n => n.id === execution.current_node_id) || null;
    } else {
      // Start from trigger node
      currentNode = nodes.find(n => n.node_type === "trigger") || null;
    }

    if (!currentNode) {
      console.error("Current node not found");
      await updateExecutionStatus(supabase, execution_id, "error", "Current node not found");
      return new Response(
        JSON.stringify({ error: "Current node not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Process the current node
    const result = await processNode(
      supabase,
      resend,
      currentNode,
      nodes,
      execution,
      contact,
      event_type,
      email_event_id
    );

    console.log("Node processing result:", result);

    if (result.completed) {
      await updateExecutionStatus(supabase, execution_id, "completed");
    } else if (result.error) {
      await updateExecutionStatus(supabase, execution_id, "error", result.error);
    } else if (result.waiting) {
      // Update to waiting state with next execution time if applicable
      await supabase
        .from("email_workflow_executions")
        .update({
          status: "waiting",
          current_node_id: result.nextNodeId || currentNode.id,
          next_execution_at: result.waitUntil || null,
          context: { ...execution.context, ...result.context },
          updated_at: new Date().toISOString(),
        })
        .eq("id", execution_id);
    } else if (result.nextNodeId) {
      // Move to next node and continue execution
      await supabase
        .from("email_workflow_executions")
        .update({
          status: "running",
          current_node_id: result.nextNodeId,
          context: { ...execution.context, ...result.context },
          updated_at: new Date().toISOString(),
        })
        .eq("id", execution_id);

      // Recursively execute next step (with a small delay to avoid stack overflow)
      const nextResult = await fetch(`${supabaseUrl}/functions/v1/execute-workflow-step`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${supabaseServiceKey}`,
        },
        body: JSON.stringify({ execution_id }),
      });
      console.log("Next step execution:", await nextResult.json());
    }

    return new Response(
      JSON.stringify({ success: true, result }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error executing workflow step:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

async function updateExecutionStatus(
  supabase: any,
  executionId: string,
  status: string,
  errorMessage?: string
) {
  const update: Record<string, any> = {
    status,
    updated_at: new Date().toISOString(),
  };
  if (status === "completed") {
    update.completed_at = new Date().toISOString();
  }
  if (errorMessage) {
    update.error_message = errorMessage;
  }
  await supabase
    .from("email_workflow_executions")
    .update(update)
    .eq("id", executionId);
}

async function processNode(
  supabase: any,
  resend: any,
  node: WorkflowNode,
  allNodes: WorkflowNode[],
  execution: WorkflowExecution,
  contact: Contact,
  eventType?: string,
  emailEventId?: string
): Promise<{
  nextNodeId?: string;
  waiting?: boolean;
  waitUntil?: string;
  completed?: boolean;
  error?: string;
  context?: Record<string, any>;
}> {
  console.log("Processing node:", node.node_type, node.id);

  switch (node.node_type) {
    case "trigger": {
      // Trigger node just moves to the next node
      const nextNode = findNextNode(node, allNodes);
      if (!nextNode) return { completed: true };
      return { nextNodeId: nextNode.id };
    }

    case "action": {
      const actionType = node.node_data.actionType ?? node.node_data.action_type;
      
      switch (actionType) {
        case "send_email": {
          if (!resend) {
            return { error: "Resend API key not configured" };
          }

          // Garde-fou unsubscribe : on n'envoie JAMAIS à un désabonné
          const normEmail = (contact.email || "").trim().toLowerCase();
          const { data: unsub } = await supabase
            .from("email_unsubscribes")
            .select("id")
            .eq("email", normEmail)
            .maybeSingle();
          if (contact.unsubscribed === true || unsub) {
            console.log("Skip send_email: contact unsubscribed", contact.id, normEmail);
            const nextNode = findNextNode(node, allNodes);
            if (!nextNode) return { completed: true };
            return { nextNodeId: nextNode.id, context: { skipped: "unsubscribed" } };
          }

          // Render via shared template-renderer (handles wrapper + attachments)
          const templateId = node.node_data.templateId ?? node.node_data.template_id;
          let rendered;
          try {
            rendered = await renderTpl(supabase, templateId, {
              prenom: contact.first_name ?? "",
              nom: contact.last_name ?? "",
              firstName: contact.first_name ?? "",
              lastName: contact.last_name ?? "",
              email: contact.email ?? "",
              program: contact.programs_interested?.[0] ?? "",
            });
          } catch (e: any) {
            return { error: e.message || "Template render failed" };
          }

          const subject = (node.node_data.subject as string) || rendered.subject;

          // Send email (with attachments if any)
          const emailPayload: Record<string, any> = {
            from: "WeiD <contact@weid.education>",
            to: [contact.email],
            subject,
            html: rendered.html,
          };
          if (rendered.attachments.length > 0) {
            emailPayload.attachments = rendered.attachments;
          }
          const emailResponse = await resend.emails.send(emailPayload);

          console.log("Email sent:", emailResponse, "attachments_bytes:", rendered.attachmentBytes);

          // Record email event
          await supabase
            .from("email_events")
            .insert({
              contact_id: contact.id,
              email_type: "workflow",
              subject: subject,
              recipient_email: contact.email,
              resend_email_id: emailResponse.id || emailResponse.data?.id,
              status: "sent",
              sent_at: new Date().toISOString(),
            });

          const nextNode = findNextNode(node, allNodes);
          if (!nextNode) return { completed: true };
          return { nextNodeId: nextNode.id, context: { lastEmailId: emailResponse.id || emailResponse.data?.id } };
        }

        case "add_tag": {
          const tag = node.node_data.tag ?? node.node_data.tag_name;
          const currentTags = contact.tags || [];
          if (!currentTags.includes(tag)) {
            await supabase
              .from("contacts")
              .update({ tags: [...currentTags, tag] })
              .eq("id", contact.id);
          }
          const nextNode = findNextNode(node, allNodes);
          if (!nextNode) return { completed: true };
          return { nextNodeId: nextNode.id };
        }

        case "update_status": {
          const newStatus = node.node_data.status ?? node.node_data.new_status;
          await supabase
            .from("contacts")
            .update({ status: newStatus })
            .eq("id", contact.id);
          const nextNode = findNextNode(node, allNodes);
          if (!nextNode) return { completed: true };
          return { nextNodeId: nextNode.id };
        }

        case "notify_team": {
          // Send notification email to admins
          if (resend) {
            const message = node.node_data.message ?? node.node_data.notify_message ?? `Workflow notification for ${contact.first_name} ${contact.last_name}`;
            await resend.emails.send({
              from: "WeiD <contact@weid.education>",
              to: ["contact@weid.education"],
              subject: `[Workflow] ${message}`,
              html: `
                <h2>Notification de workflow</h2>
                <p><strong>Contact:</strong> ${contact.first_name} ${contact.last_name}</p>
                <p><strong>Email:</strong> ${contact.email}</p>
                <p><strong>Message:</strong> ${message}</p>
                <p><strong>Workflow:</strong> ${execution.workflow_id}</p>
              `,
            });
          }
          const nextNode = findNextNode(node, allNodes);
          if (!nextNode) return { completed: true };
          return { nextNodeId: nextNode.id };
        }

        default:
          return { error: `Unknown action type: ${actionType}` };
      }
    }

    case "condition": {
      const conditionType = node.node_data.conditionType ?? node.node_data.condition_type;
      let conditionMet = false;

      switch (conditionType) {
        case "email_opened": {
          // Check if waiting for email open event
          if (eventType === "email.opened") {
            conditionMet = true;
          } else {
            // Check if email was already opened
            const lastEmailId = execution.context?.lastEmailId;
            if (lastEmailId) {
              const { data: emailEvent } = await supabase
                .from("email_events")
                .select("opened_at")
                .eq("resend_email_id", lastEmailId)
                .single();
              conditionMet = !!emailEvent?.opened_at;
            }
            // If not opened yet, wait
            if (!conditionMet) {
              const timeout = node.node_data.timeout || 24; // hours
              const waitUntil = new Date(Date.now() + timeout * 60 * 60 * 1000).toISOString();
              return { waiting: true, waitUntil, context: { waitingFor: "email_opened" } };
            }
          }
          break;
        }

        case "email_clicked":
        case "link_clicked": {
          if (eventType === "email.clicked") {
            conditionMet = true;
          } else {
            const lastEmailId = execution.context?.lastEmailId;
            if (lastEmailId) {
              const { data: emailEvent } = await supabase
                .from("email_events")
                .select("clicked_at")
                .eq("resend_email_id", lastEmailId)
                .single();
              conditionMet = !!emailEvent?.clicked_at;
            }
            if (!conditionMet) {
              const timeout = node.node_data.timeout || 24;
              const waitUntil = new Date(Date.now() + timeout * 60 * 60 * 1000).toISOString();
              return { waiting: true, waitUntil, context: { waitingFor: "email_clicked" } };
            }
          }
          break;
        }

        case "has_tag": {
          const tag = node.node_data.tag ?? node.node_data.check_tag;
          conditionMet = (contact.tags || []).includes(tag);
          break;
        }

        case "has_status": {
          const status = node.node_data.status ?? node.node_data.check_status;
          conditionMet = contact.status === status;
          break;
        }

        default:
          return { error: `Unknown condition type: ${conditionType}` };
      }

      // Find the appropriate branch
      const yesNode = allNodes.find(n => n.parent_node_id === node.id && n.branch_type === "yes");
      const noNode = allNodes.find(n => n.parent_node_id === node.id && n.branch_type === "no");

      const nextNode = conditionMet ? yesNode : noNode;
      
      if (!nextNode) {
        // If no branch found, try to find next node without branch
        const fallbackNode = findNextNode(node, allNodes);
        if (!fallbackNode) return { completed: true };
        return { nextNodeId: fallbackNode.id };
      }
      
      return { nextNodeId: nextNode.id };
    }

    case "delay": {
      const delayMode = String(node.node_data.delay_mode || "relative");

      // Mode "Avant la JPO" : on attend jusqu'à jpo_date - X jours (09:00 Europe/Paris)
      if (delayMode === "before_event") {
        const jpoDate = execution.context?.jpo_date as string | undefined;
        const daysBefore = Number(node.node_data.days_before_event ?? 0);
        if (!jpoDate) {
          console.log("delay before_event: no jpo_date in context, skipping node");
          const nextNode = findNextNode(node, allNodes);
          if (!nextNode) return { completed: true };
          return { nextNodeId: nextNode.id };
        }
        // jpoDate au format YYYY-MM-DD → cible 09:00 Europe/Paris (~07:00 UTC en été, 08:00 UTC en hiver, on prend 08:00 UTC en fallback)
        const target = new Date(`${jpoDate}T08:00:00Z`);
        target.setUTCDate(target.getUTCDate() - daysBefore);
        const now = Date.now();
        if (target.getTime() <= now) {
          // Trop tard : pas de rattrapage, on passe à l'étape suivante
          console.log(`delay before_event: J-${daysBefore} déjà passé pour JPO ${jpoDate}, skip`);
          const nextNode = findNextNode(node, allNodes);
          if (!nextNode) return { completed: true };
          return { nextNodeId: nextNode.id };
        }
        const waitUntil = target.toISOString();
        const nextNode = findNextNode(node, allNodes);
        return {
          waiting: true,
          waitUntil,
          nextNodeId: nextNode?.id,
          context: { delayCompleted: false },
        };
      }

      // Mode "Après la JPO" : on attend jusqu'à jpo_date + X jours (09:00 Europe/Paris)
      if (delayMode === "after_event") {
        const jpoDate = execution.context?.jpo_date as string | undefined;
        const daysAfter = Number(node.node_data.days_after_event ?? 0);
        if (!jpoDate) {
          console.log("delay after_event: no jpo_date in context, skipping node");
          const nextNode = findNextNode(node, allNodes);
          if (!nextNode) return { completed: true };
          return { nextNodeId: nextNode.id };
        }
        const target = new Date(`${jpoDate}T08:00:00Z`);
        target.setUTCDate(target.getUTCDate() + daysAfter);
        const now = Date.now();
        if (target.getTime() <= now) {
          console.log(`delay after_event: J+${daysAfter} déjà passé pour JPO ${jpoDate}, skip`);
          const nextNode = findNextNode(node, allNodes);
          if (!nextNode) return { completed: true };
          return { nextNodeId: nextNode.id };
        }
        const waitUntil = target.toISOString();
        const nextNode = findNextNode(node, allNodes);
        return {
          waiting: true,
          waitUntil,
          nextNodeId: nextNode?.id,
          context: { delayCompleted: false },
        };
      }

      // Mode relatif (existant)
      let totalHours = (node.node_data.hours || 0) + ((node.node_data.days || 0) * 24);
      // Support NodeEditor schema: delay_value + delay_unit (minutes/hours/days)
      const dv = Number(node.node_data.delay_value || 0);
      const du = String(node.node_data.delay_unit || "");
      if (dv > 0) {
        if (du === "minutes") totalHours += dv / 60;
        else if (du === "days") totalHours += dv * 24;
        else totalHours += dv; // hours default
      }

      if (totalHours > 0) {
        const waitUntil = new Date(Date.now() + totalHours * 60 * 60 * 1000).toISOString();
        const nextNode = findNextNode(node, allNodes);
        return { 
          waiting: true, 
          waitUntil,
          nextNodeId: nextNode?.id,
          context: { delayCompleted: false }
        };
      }

      const nextNode = findNextNode(node, allNodes);
      if (!nextNode) return { completed: true };
      return { nextNodeId: nextNode.id };
    }

    default:
      return { error: `Unknown node type: ${node.node_type}` };
  }
}

function findNextNode(currentNode: WorkflowNode, allNodes: WorkflowNode[]): WorkflowNode | null {
  // Only follow explicit parent_node_id links (without branch_type).
  // No sort_order fallback: it would chain the leaf of a "yes" branch into
  // the "no" branch and execute both, defeating conditional logic.
  const childNode = allNodes.find(n =>
    n.parent_node_id === currentNode.id &&
    !n.branch_type
  );
  return childNode || null;
}

serve(handler);
