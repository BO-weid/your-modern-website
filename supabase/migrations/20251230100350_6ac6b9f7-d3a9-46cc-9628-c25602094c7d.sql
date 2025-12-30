-- Create contact activity logs table
CREATE TABLE public.contact_activity_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  changed_by UUID REFERENCES auth.users(id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.contact_activity_logs ENABLE ROW LEVEL SECURITY;

-- Admins can manage activity logs
CREATE POLICY "Admins can manage contact_activity_logs"
ON public.contact_activity_logs
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

-- System can insert activity logs (for edge functions/triggers)
CREATE POLICY "System can insert contact_activity_logs"
ON public.contact_activity_logs
FOR INSERT
WITH CHECK (true);

-- Index for fast lookups by contact
CREATE INDEX idx_contact_activity_logs_contact_id ON public.contact_activity_logs(contact_id);
CREATE INDEX idx_contact_activity_logs_created_at ON public.contact_activity_logs(created_at DESC);