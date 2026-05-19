-- Add columns for JPO reminder + public 1-click confirmation
ALTER TABLE public.interactions
  ADD COLUMN IF NOT EXISTS confirmation_token text,
  ADD COLUMN IF NOT EXISTS confirmation_token_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS reminder_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS reminder_response_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS interactions_confirmation_token_uidx
  ON public.interactions (confirmation_token)
  WHERE confirmation_token IS NOT NULL;