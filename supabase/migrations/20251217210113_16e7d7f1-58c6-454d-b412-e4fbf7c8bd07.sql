-- Create contact_stage_interests table for tracking stage interest levels
CREATE TABLE public.contact_stage_interests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  stage_id uuid NOT NULL REFERENCES public.stages(id) ON DELETE CASCADE,
  interest_level text NOT NULL CHECK (interest_level IN ('froid', 'tiede', 'chaud')),
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(contact_id, stage_id)
);

-- Enable RLS
ALTER TABLE public.contact_stage_interests ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Admins can manage contact_stage_interests"
ON public.contact_stage_interests
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Public can insert contact_stage_interests"
ON public.contact_stage_interests
FOR INSERT
WITH CHECK (true);

-- Trigger for updated_at
CREATE TRIGGER update_contact_stage_interests_updated_at
BEFORE UPDATE ON public.contact_stage_interests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();