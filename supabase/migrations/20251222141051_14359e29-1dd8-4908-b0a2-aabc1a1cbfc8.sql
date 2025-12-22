-- Add new columns to email_events for complete tracking
ALTER TABLE public.email_events
ADD COLUMN IF NOT EXISTS open_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS click_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_opened_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS last_clicked_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS delivered_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS complained_at timestamp with time zone;

-- Create email_open_history table for detailed open/click tracking
CREATE TABLE IF NOT EXISTS public.email_open_history (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email_event_id uuid NOT NULL REFERENCES public.email_events(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  occurred_at timestamp with time zone NOT NULL DEFAULT now(),
  ip_address text,
  user_agent text,
  link_url text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on email_open_history
ALTER TABLE public.email_open_history ENABLE ROW LEVEL SECURITY;

-- RLS policies for email_open_history (use IF NOT EXISTS pattern via DO block)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'email_open_history' AND policyname = 'Admins can manage email_open_history') THEN
    CREATE POLICY "Admins can manage email_open_history" ON public.email_open_history FOR ALL USING (is_admin()) WITH CHECK (is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'email_open_history' AND policyname = 'System can insert email_open_history') THEN
    CREATE POLICY "System can insert email_open_history" ON public.email_open_history FOR INSERT WITH CHECK (true);
  END IF;
END $$;

-- Create email_reminders table for automated and manual reminders
CREATE TABLE IF NOT EXISTS public.email_reminders (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  original_email_event_id uuid REFERENCES public.email_events(id) ON DELETE SET NULL,
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  reminder_type text NOT NULL DEFAULT 'auto',
  trigger_reason text,
  email_type text NOT NULL,
  program text,
  status text NOT NULL DEFAULT 'pending',
  scheduled_at timestamp with time zone,
  sent_at timestamp with time zone,
  resend_email_id text,
  error_message text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on email_reminders
ALTER TABLE public.email_reminders ENABLE ROW LEVEL SECURITY;

-- RLS policies for email_reminders
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'email_reminders' AND policyname = 'Admins can manage email_reminders') THEN
    CREATE POLICY "Admins can manage email_reminders" ON public.email_reminders FOR ALL USING (is_admin()) WITH CHECK (is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'email_reminders' AND policyname = 'System can insert email_reminders') THEN
    CREATE POLICY "System can insert email_reminders" ON public.email_reminders FOR INSERT WITH CHECK (true);
  END IF;
END $$;

-- Create indexes (only if not exists)
CREATE INDEX IF NOT EXISTS idx_email_events_status ON public.email_events(status);
CREATE INDEX IF NOT EXISTS idx_email_events_email_type ON public.email_events(email_type);
CREATE INDEX IF NOT EXISTS idx_email_events_resend_email_id ON public.email_events(resend_email_id);
CREATE INDEX IF NOT EXISTS idx_email_open_history_email_event_id ON public.email_open_history(email_event_id);
CREATE INDEX IF NOT EXISTS idx_email_reminders_contact_id ON public.email_reminders(contact_id);
CREATE INDEX IF NOT EXISTS idx_email_reminders_status ON public.email_reminders(status);

-- Trigger for updated_at on email_reminders
DROP TRIGGER IF EXISTS update_email_reminders_updated_at ON public.email_reminders;
CREATE TRIGGER update_email_reminders_updated_at
BEFORE UPDATE ON public.email_reminders
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();