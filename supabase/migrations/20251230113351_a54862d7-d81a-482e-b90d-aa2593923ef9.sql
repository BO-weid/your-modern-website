-- Table pour le suivi des leads brochure
CREATE TABLE public.brochure_follow_ups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interaction_id UUID REFERENCES public.interactions(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  call_status TEXT NOT NULL DEFAULT 'pending', -- pending, called, qualified, follow_up, lost, no_answer
  call_date TIMESTAMP WITH TIME ZONE,
  call_notes TEXT,
  next_follow_up_date TIMESTAMP WITH TIME ZONE,
  qualification TEXT, -- hot, warm, cold
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.brochure_follow_ups ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Admins can manage brochure_follow_ups" 
ON public.brochure_follow_ups 
FOR ALL 
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "System can insert brochure_follow_ups" 
ON public.brochure_follow_ups 
FOR INSERT 
WITH CHECK (true);

-- Trigger for updated_at
CREATE TRIGGER update_brochure_follow_ups_updated_at
BEFORE UPDATE ON public.brochure_follow_ups
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Index for faster queries
CREATE INDEX idx_brochure_follow_ups_contact_id ON public.brochure_follow_ups(contact_id);
CREATE INDEX idx_brochure_follow_ups_call_status ON public.brochure_follow_ups(call_status);

-- Ajouter colonnes pour la confirmation téléphonique JPO dans interactions
ALTER TABLE public.interactions 
ADD COLUMN IF NOT EXISTS call_confirmed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS call_confirmed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS call_notes TEXT,
ADD COLUMN IF NOT EXISTS attended BOOLEAN;

-- Ajouter colonnes source dans candidatures
ALTER TABLE public.candidatures 
ADD COLUMN IF NOT EXISTS source_type TEXT, -- brochure, jpo, direct, stage, referral
ADD COLUMN IF NOT EXISTS source_interaction_id UUID REFERENCES public.interactions(id);