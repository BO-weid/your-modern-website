
-- 1) Table audit des webhooks entrants
CREATE TABLE IF NOT EXISTS public.webhook_events_received (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  event_type text,
  received_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'received',
  error_message text,
  request_headers jsonb,
  request_body jsonb,
  processed_record_id uuid,
  retry_count int NOT NULL DEFAULT 0,
  last_retry_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_webhook_events_received_provider_received_at
  ON public.webhook_events_received (provider, received_at DESC);
CREATE INDEX IF NOT EXISTS idx_webhook_events_received_status
  ON public.webhook_events_received (status) WHERE status <> 'processed';

ALTER TABLE public.webhook_events_received ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read webhook_events_received"
  ON public.webhook_events_received FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admins update webhook_events_received"
  ON public.webhook_events_received FOR UPDATE
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "System insert webhook_events_received"
  ON public.webhook_events_received FOR INSERT
  WITH CHECK (true);

-- 2) Sécurité storage : candidatures-documents (admins only)
DROP POLICY IF EXISTS "Allow authenticated read from candidatures-documents" ON storage.objects;

CREATE POLICY "Admins read candidatures-documents"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'candidatures-documents' AND public.is_admin());

-- 3) Sécurité storage : professors bucket — restreindre écriture aux admins
DROP POLICY IF EXISTS "Authenticated users can upload professors" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update professors" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete professors" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload professors" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update professors" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete professors" ON storage.objects;

CREATE POLICY "Admins upload professors"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'professors' AND public.is_admin());

CREATE POLICY "Admins update professors"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'professors' AND public.is_admin())
  WITH CHECK (bucket_id = 'professors' AND public.is_admin());

CREATE POLICY "Admins delete professors"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'professors' AND public.is_admin());
