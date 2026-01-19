-- Add assigned_to column to contacts table for team member assignment
ALTER TABLE public.contacts 
ADD COLUMN assigned_to UUID REFERENCES auth.users(id);

-- Create index for efficient lookups by assigned user
CREATE INDEX idx_contacts_assigned_to ON public.contacts(assigned_to);

-- Add comment for documentation
COMMENT ON COLUMN public.contacts.assigned_to IS 'Team member responsible for this contact';