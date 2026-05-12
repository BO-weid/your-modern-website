ALTER TABLE public.contact_activity_logs
  ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE UNIQUE INDEX IF NOT EXISTS contact_activity_logs_gmail_msg_unique
  ON public.contact_activity_logs ((metadata->>'gmail_message_id'))
  WHERE action_type IN ('email_entrant', 'email_sortant')
    AND metadata ? 'gmail_message_id';

CREATE INDEX IF NOT EXISTS contact_activity_logs_action_type_idx
  ON public.contact_activity_logs (action_type);

CREATE INDEX IF NOT EXISTS contact_activity_logs_contact_created_idx
  ON public.contact_activity_logs (contact_id, created_at DESC);