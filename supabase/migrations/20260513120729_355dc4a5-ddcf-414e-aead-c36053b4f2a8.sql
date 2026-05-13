
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Remove existing job if any
DO $$
BEGIN
  PERFORM cron.unschedule('process-campaign-batch-every-minute');
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

SELECT cron.schedule(
  'process-campaign-batch-every-minute',
  '* * * * *',
  $$
  SELECT net.http_post(
    url := 'https://wvzpjqdhsriwyhzizind.supabase.co/functions/v1/process-campaign-batch',
    headers := '{"Content-Type":"application/json","apikey":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2enBqcWRoc3Jpd3loeml6aW5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NTYyODIsImV4cCI6MjA4MTUzMjI4Mn0.Q-SdSIbcjUZpaBNMVlpCRh8hvqN-k6am5Q3_L20GHZw","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2enBqcWRoc3Jpd3loeml6aW5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NTYyODIsImV4cCI6MjA4MTUzMjI4Mn0.Q-SdSIbcjUZpaBNMVlpCRh8hvqN-k6am5Q3_L20GHZw"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);
