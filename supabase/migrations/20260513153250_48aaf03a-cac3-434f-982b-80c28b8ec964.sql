
-- 1. Compteurs agrégés sur campagnes
ALTER TABLE public.email_campaigns
  ADD COLUMN IF NOT EXISTS delivered_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS opened_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS clicked_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS complained_count integer NOT NULL DEFAULT 0;

-- 2. Champs détaillés sur destinataires
ALTER TABLE public.email_campaign_recipients
  ADD COLUMN IF NOT EXISTS last_clicked_url text,
  ADD COLUMN IF NOT EXISTS clicked_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS bounce_reason text,
  ADD COLUMN IF NOT EXISTS bounce_type text,
  ADD COLUMN IF NOT EXISTS complained_at timestamptz;

-- 3. Index sur resend_email_id pour le routing webhook
CREATE INDEX IF NOT EXISTS idx_email_campaign_recipients_resend_email_id
  ON public.email_campaign_recipients(resend_email_id)
  WHERE resend_email_id IS NOT NULL;

-- 4. Table d'idempotence des webhooks
CREATE TABLE IF NOT EXISTS public.webhook_events_processed (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  provider text NOT NULL,
  event_id text NOT NULL,
  event_type text,
  processed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, event_id)
);

ALTER TABLE public.webhook_events_processed ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view webhook events"
  ON public.webhook_events_processed
  FOR SELECT
  USING (public.is_admin());

CREATE INDEX IF NOT EXISTS idx_webhook_events_processed_at
  ON public.webhook_events_processed(processed_at DESC);
