
-- Add body_md (Markdown source) and is_system flag to email_templates
ALTER TABLE public.email_templates
  ADD COLUMN IF NOT EXISTS body_md text,
  ADD COLUMN IF NOT EXISTS is_system boolean NOT NULL DEFAULT false;

-- Mark existing system templates as protected
UPDATE public.email_templates
SET is_system = true
WHERE category = 'system';

-- Trigger to auto-update updated_at if not already present
DROP TRIGGER IF EXISTS trg_email_templates_updated_at ON public.email_templates;
CREATE TRIGGER trg_email_templates_updated_at
BEFORE UPDATE ON public.email_templates
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Block deletion of system templates (defense in depth on top of UI/RLS)
CREATE OR REPLACE FUNCTION public.prevent_system_template_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.is_system = true THEN
    RAISE EXCEPTION 'Les templates système ne peuvent pas être supprimés' USING ERRCODE = 'P0001';
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_email_templates_prevent_system_delete ON public.email_templates;
CREATE TRIGGER trg_email_templates_prevent_system_delete
BEFORE DELETE ON public.email_templates
FOR EACH ROW EXECUTE FUNCTION public.prevent_system_template_delete();
