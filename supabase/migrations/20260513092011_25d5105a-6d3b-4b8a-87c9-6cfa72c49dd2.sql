
-- 1. email_campaigns
CREATE TABLE public.email_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  subject text NOT NULL,
  body_text text NOT NULL DEFAULT '',
  from_name text NOT NULL DEFAULT 'WeiD School Talents',
  from_email text NOT NULL DEFAULT 'contact@weid.education',
  reply_to text NOT NULL DEFAULT 'francois.libert@weid.one',
  segment_filters jsonb NOT NULL DEFAULT '{}'::jsonb,
  manual_recipient_ids uuid[] DEFAULT NULL,
  recipient_count integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','scheduled','sending','sent','cancelled')),
  scheduled_at timestamptz,
  sent_at timestamptz,
  sending_started_at timestamptz,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_email_campaigns_status ON public.email_campaigns(status);
CREATE INDEX idx_email_campaigns_scheduled_at ON public.email_campaigns(scheduled_at) WHERE status = 'scheduled';
CREATE INDEX idx_email_campaigns_created_at ON public.email_campaigns(created_at DESC);

ALTER TABLE public.email_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage email_campaigns"
  ON public.email_campaigns FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE TRIGGER update_email_campaigns_updated_at
  BEFORE UPDATE ON public.email_campaigns
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. email_campaign_recipients
CREATE TABLE public.email_campaign_recipients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.email_campaigns(id) ON DELETE CASCADE,
  contact_id uuid NOT NULL,
  email text NOT NULL,
  personalization_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  resend_email_id text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','sending','sent','delivered','opened','clicked','bounced','complained','unsubscribed','failed','skipped')),
  error_message text,
  sent_at timestamptz,
  delivered_at timestamptz,
  opened_at timestamptz,
  last_opened_at timestamptz,
  clicked_at timestamptz,
  last_clicked_at timestamptz,
  bounced_at timestamptz,
  open_count integer NOT NULL DEFAULT 0,
  click_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (campaign_id, contact_id)
);

CREATE INDEX idx_ecr_campaign_id ON public.email_campaign_recipients(campaign_id);
CREATE INDEX idx_ecr_contact_id ON public.email_campaign_recipients(contact_id);
CREATE INDEX idx_ecr_status ON public.email_campaign_recipients(status);
CREATE INDEX idx_ecr_resend_email_id ON public.email_campaign_recipients(resend_email_id) WHERE resend_email_id IS NOT NULL;
CREATE INDEX idx_ecr_pending ON public.email_campaign_recipients(campaign_id, status) WHERE status = 'pending';

ALTER TABLE public.email_campaign_recipients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage email_campaign_recipients"
  ON public.email_campaign_recipients FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "System inserts email_campaign_recipients"
  ON public.email_campaign_recipients FOR INSERT
  WITH CHECK (true);

CREATE TRIGGER update_email_campaign_recipients_updated_at
  BEFORE UPDATE ON public.email_campaign_recipients
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. email_unsubscribes
CREATE TABLE public.email_unsubscribes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid,
  email text NOT NULL,
  unsubscribed_at timestamptz NOT NULL DEFAULT now(),
  reason text,
  source_campaign_id uuid REFERENCES public.email_campaigns(id) ON DELETE SET NULL,
  source text NOT NULL DEFAULT 'campaign_link' CHECK (source IN ('campaign_link','complaint','manual','import')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (email)
);

CREATE INDEX idx_unsub_contact_id ON public.email_unsubscribes(contact_id);
CREATE INDEX idx_unsub_email ON public.email_unsubscribes(lower(email));

ALTER TABLE public.email_unsubscribes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read email_unsubscribes"
  ON public.email_unsubscribes FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admins delete email_unsubscribes"
  ON public.email_unsubscribes FOR DELETE
  USING (public.is_admin());

CREATE POLICY "Public can insert unsubscribes"
  ON public.email_unsubscribes FOR INSERT
  WITH CHECK (true);

-- 4. Add campaign_id to email_events for unified contact timeline
ALTER TABLE public.email_events
  ADD COLUMN IF NOT EXISTS campaign_id uuid REFERENCES public.email_campaigns(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_email_events_campaign_id
  ON public.email_events(campaign_id) WHERE campaign_id IS NOT NULL;

-- 5. Add unsubscribed flag on contacts (marketing only — does NOT affect transactional)
ALTER TABLE public.contacts
  ADD COLUMN IF NOT EXISTS unsubscribed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS unsubscribed_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_contacts_unsubscribed
  ON public.contacts(unsubscribed) WHERE unsubscribed = true;
