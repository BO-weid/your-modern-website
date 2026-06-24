-- Blog admin: view rankings (fed by GA4) + weekly AI topic proposals (SEO & AI-SEO)
-- Tables, RLS (admins read; service-role writes via edge functions), indexes, cron jobs.

-- =====================================================================
-- 1. Tables
-- =====================================================================

-- Daily blog article views, sourced from Google Analytics 4 (one row per slug/day).
CREATE TABLE IF NOT EXISTS public.blog_views_daily (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        text NOT NULL,
  view_date   date NOT NULL,
  views       integer NOT NULL DEFAULT 0,
  source      text NOT NULL DEFAULT 'ga4',
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT blog_views_daily_slug_date_key UNIQUE (slug, view_date)
);

CREATE INDEX IF NOT EXISTS idx_blog_views_daily_slug ON public.blog_views_daily (slug);
CREATE INDEX IF NOT EXISTS idx_blog_views_daily_date ON public.blog_views_daily (view_date);

-- Weekly AI-generated article topic proposals awaiting admin validation.
CREATE TABLE IF NOT EXISTS public.blog_topic_proposals (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_of           date NOT NULL,
  kind              text NOT NULL CHECK (kind IN ('seo', 'ai_seo')),
  title             text NOT NULL,
  suggested_slug    text,
  rationale         text,
  target_query      text,
  formation_tags    text[] NOT NULL DEFAULT '{}',
  status            text NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending', 'validated', 'rejected', 'generated', 'failed')),
  generated_post_id uuid REFERENCES public.blog_posts(id) ON DELETE SET NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  validated_at      timestamptz,
  validated_by      uuid
);

CREATE INDEX IF NOT EXISTS idx_blog_topic_proposals_status ON public.blog_topic_proposals (status);
CREATE INDEX IF NOT EXISTS idx_blog_topic_proposals_week ON public.blog_topic_proposals (week_of);

-- =====================================================================
-- 2. RLS — admins can read; proposals are updatable by admins (validate/reject).
--    Edge functions use the service-role key, which bypasses RLS.
-- =====================================================================

ALTER TABLE public.blog_views_daily      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_topic_proposals  ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read blog views" ON public.blog_views_daily;
CREATE POLICY "Admins can read blog views"
  ON public.blog_views_daily FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can read topic proposals" ON public.blog_topic_proposals;
CREATE POLICY "Admins can read topic proposals"
  ON public.blog_topic_proposals FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update topic proposals" ON public.blog_topic_proposals;
CREATE POLICY "Admins can update topic proposals"
  ON public.blog_topic_proposals FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =====================================================================
-- 2b. Rankings RPC — server-side aggregation (the daily table grows large).
--     SECURITY INVOKER (default): RLS on blog_views_daily restricts to admins.
-- =====================================================================

CREATE OR REPLACE FUNCTION public.blog_view_rankings(days integer DEFAULT NULL, max_rows integer DEFAULT 20)
RETURNS TABLE (slug text, title text, views bigint)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT v.slug, p.title, SUM(v.views)::bigint AS views
  FROM public.blog_views_daily v
  LEFT JOIN public.blog_posts p ON p.slug = v.slug
  WHERE days IS NULL OR v.view_date >= (CURRENT_DATE - days)
  GROUP BY v.slug, p.title
  ORDER BY views DESC
  LIMIT max_rows;
$$;

-- =====================================================================
-- 3. Scheduled jobs (pg_cron + pg_net). Mirrors the existing pattern in
--    20260520135816_*.sql. The anon key below is the public publishable key.
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- 3a. Daily GA4 → blog_views_daily sync (05:30 UTC)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'sync-ga4-blog-views-daily') THEN
    PERFORM cron.unschedule('sync-ga4-blog-views-daily');
  END IF;
END$$;

SELECT cron.schedule(
  'sync-ga4-blog-views-daily',
  '30 5 * * *',
  $$
  SELECT net.http_post(
    url := 'https://wvzpjqdhsriwyhzizind.supabase.co/functions/v1/sync-ga4-blog-views',
    headers := '{"Content-Type":"application/json","apikey":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2enBqcWRoc3Jpd3loeml6aW5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NTYyODIsImV4cCI6MjA4MTUzMjI4Mn0.Q-SdSIbcjUZpaBNMVlpCRh8hvqN-k6am5Q3_L20GHZw","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2enBqcWRoc3Jpd3loeml6aW5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NTYyODIsImV4cCI6MjA4MTUzMjI4Mn0.Q-SdSIbcjUZpaBNMVlpCRh8hvqN-k6am5Q3_L20GHZw"}'::jsonb,
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
  $$
);

-- 3b. Weekly blog topic proposals (Monday 09:00 UTC)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'generate-blog-topics-weekly') THEN
    PERFORM cron.unschedule('generate-blog-topics-weekly');
  END IF;
END$$;

SELECT cron.schedule(
  'generate-blog-topics-weekly',
  '0 9 * * 1',
  $$
  SELECT net.http_post(
    url := 'https://wvzpjqdhsriwyhzizind.supabase.co/functions/v1/generate-blog-topics',
    headers := '{"Content-Type":"application/json","apikey":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2enBqcWRoc3Jpd3loeml6aW5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NTYyODIsImV4cCI6MjA4MTUzMjI4Mn0.Q-SdSIbcjUZpaBNMVlpCRh8hvqN-k6am5Q3_L20GHZw","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2enBqcWRoc3Jpd3loeml6aW5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NTYyODIsImV4cCI6MjA4MTUzMjI4Mn0.Q-SdSIbcjUZpaBNMVlpCRh8hvqN-k6am5Q3_L20GHZw"}'::jsonb,
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
  $$
);
