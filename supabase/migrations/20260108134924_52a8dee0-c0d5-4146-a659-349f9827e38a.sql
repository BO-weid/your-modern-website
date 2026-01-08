-- Create email_templates table for reusable email templates
CREATE TABLE public.email_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  html_content TEXT NOT NULL,
  variables JSONB DEFAULT '[]'::jsonb,
  category TEXT NOT NULL DEFAULT 'general',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create email_workflows table for workflow definitions
CREATE TABLE public.email_workflows (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  trigger_type TEXT NOT NULL, -- 'brochure', 'jpo'
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create email_workflow_nodes table for workflow nodes (actions, conditions, delays)
CREATE TABLE public.email_workflow_nodes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  workflow_id UUID NOT NULL REFERENCES public.email_workflows(id) ON DELETE CASCADE,
  node_type TEXT NOT NULL, -- 'trigger', 'condition', 'action', 'delay'
  node_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  position_x NUMERIC NOT NULL DEFAULT 0,
  position_y NUMERIC NOT NULL DEFAULT 0,
  parent_node_id UUID REFERENCES public.email_workflow_nodes(id) ON DELETE SET NULL,
  branch_type TEXT, -- 'yes', 'no' for condition branches
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create email_workflow_executions table for tracking active workflow executions
CREATE TABLE public.email_workflow_executions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  workflow_id UUID NOT NULL REFERENCES public.email_workflows(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  current_node_id UUID REFERENCES public.email_workflow_nodes(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'running', -- 'running', 'waiting', 'completed', 'cancelled', 'failed'
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  next_execution_at TIMESTAMP WITH TIME ZONE,
  context JSONB DEFAULT '{}'::jsonb,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_workflow_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_workflow_executions ENABLE ROW LEVEL SECURITY;

-- Policies for email_templates
CREATE POLICY "Admins can manage email_templates"
ON public.email_templates
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Public can view active email_templates"
ON public.email_templates
FOR SELECT
USING (status = 'active');

-- Policies for email_workflows
CREATE POLICY "Admins can manage email_workflows"
ON public.email_workflows
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

-- Policies for email_workflow_nodes
CREATE POLICY "Admins can manage email_workflow_nodes"
ON public.email_workflow_nodes
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

-- Policies for email_workflow_executions
CREATE POLICY "Admins can manage email_workflow_executions"
ON public.email_workflow_executions
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "System can insert email_workflow_executions"
ON public.email_workflow_executions
FOR INSERT
WITH CHECK (true);

CREATE POLICY "System can update email_workflow_executions"
ON public.email_workflow_executions
FOR UPDATE
USING (true);

-- Create triggers for updated_at
CREATE TRIGGER update_email_templates_updated_at
BEFORE UPDATE ON public.email_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_email_workflows_updated_at
BEFORE UPDATE ON public.email_workflows
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_email_workflow_nodes_updated_at
BEFORE UPDATE ON public.email_workflow_nodes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_email_workflow_executions_updated_at
BEFORE UPDATE ON public.email_workflow_executions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_email_workflow_nodes_workflow_id ON public.email_workflow_nodes(workflow_id);
CREATE INDEX idx_email_workflow_nodes_parent_node_id ON public.email_workflow_nodes(parent_node_id);
CREATE INDEX idx_email_workflow_executions_workflow_id ON public.email_workflow_executions(workflow_id);
CREATE INDEX idx_email_workflow_executions_contact_id ON public.email_workflow_executions(contact_id);
CREATE INDEX idx_email_workflow_executions_status ON public.email_workflow_executions(status);
CREATE INDEX idx_email_workflow_executions_next_execution ON public.email_workflow_executions(next_execution_at) WHERE status = 'waiting';