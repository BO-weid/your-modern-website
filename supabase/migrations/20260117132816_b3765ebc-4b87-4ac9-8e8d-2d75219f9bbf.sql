-- Create inbox_emails table for storing received emails
CREATE TABLE public.inbox_emails (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  from_email TEXT NOT NULL,
  from_name TEXT,
  to_email TEXT NOT NULL,
  subject TEXT,
  body_text TEXT,
  body_html TEXT,
  received_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  resend_email_id TEXT,
  contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'unread',
  is_archived BOOLEAN NOT NULL DEFAULT false,
  replied_at TIMESTAMP WITH TIME ZONE,
  reply_email_event_id UUID REFERENCES public.email_events(id) ON DELETE SET NULL,
  raw_payload JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes for common queries
CREATE INDEX idx_inbox_emails_contact_id ON public.inbox_emails(contact_id);
CREATE INDEX idx_inbox_emails_status ON public.inbox_emails(status);
CREATE INDEX idx_inbox_emails_to_email ON public.inbox_emails(to_email);
CREATE INDEX idx_inbox_emails_received_at ON public.inbox_emails(received_at DESC);
CREATE INDEX idx_inbox_emails_from_email ON public.inbox_emails(from_email);

-- Enable Row Level Security
ALTER TABLE public.inbox_emails ENABLE ROW LEVEL SECURITY;

-- Create policies for admin access
CREATE POLICY "Admins can view all inbox emails"
ON public.inbox_emails
FOR SELECT
USING (public.is_admin());

CREATE POLICY "Admins can insert inbox emails"
ON public.inbox_emails
FOR INSERT
WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update inbox emails"
ON public.inbox_emails
FOR UPDATE
USING (public.is_admin());

CREATE POLICY "Admins can delete inbox emails"
ON public.inbox_emails
FOR DELETE
USING (public.is_admin());

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_inbox_emails_updated_at
BEFORE UPDATE ON public.inbox_emails
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();