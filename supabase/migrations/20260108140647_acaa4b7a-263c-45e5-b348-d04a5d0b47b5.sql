-- Add trigger_program column to email_workflows for granular triggers
ALTER TABLE public.email_workflows 
ADD COLUMN trigger_program text;

-- Add comment
COMMENT ON COLUMN public.email_workflows.trigger_program IS 'Optional program filter for brochure/contact triggers (e.g., prepa-ecg, school-talents)';