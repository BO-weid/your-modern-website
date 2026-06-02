ALTER TABLE public.contacts
  ADD COLUMN IF NOT EXISTS candidature_reminder_sent_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS candidature_reminder_type TEXT NULL;