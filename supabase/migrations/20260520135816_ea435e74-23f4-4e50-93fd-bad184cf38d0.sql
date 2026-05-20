
-- 1. Enable pg_cron + pg_net (idempotent)
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- 2. Anti-doublon : un même contact ne peut pas avoir deux exécutions actives (running/waiting) dans le même workflow
CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_workflow_execution_per_contact
  ON public.email_workflow_executions (workflow_id, contact_id)
  WHERE status IN ('running', 'waiting');

-- 3. Schedule process-workflow-delays every minute
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'process-workflow-delays-every-minute') THEN
    PERFORM cron.unschedule('process-workflow-delays-every-minute');
  END IF;
END$$;

SELECT cron.schedule(
  'process-workflow-delays-every-minute',
  '* * * * *',
  $$
  SELECT net.http_post(
    url := 'https://wvzpjqdhsriwyhzizind.supabase.co/functions/v1/process-workflow-delays',
    headers := '{"Content-Type":"application/json","apikey":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2enBqcWRoc3Jpd3loeml6aW5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NTYyODIsImV4cCI6MjA4MTUzMjI4Mn0.Q-SdSIbcjUZpaBNMVlpCRh8hvqN-k6am5Q3_L20GHZw","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2enBqcWRoc3Jpd3loeml6aW5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NTYyODIsImV4cCI6MjA4MTUzMjI4Mn0.Q-SdSIbcjUZpaBNMVlpCRh8hvqN-k6am5Q3_L20GHZw"}'::jsonb,
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);
