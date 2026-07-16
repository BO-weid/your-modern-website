-- Optional admin comment attached when validating a topic proposal;
-- injected into the article-generation prompt as writing guidance.
ALTER TABLE public.blog_topic_proposals
  ADD COLUMN IF NOT EXISTS validation_comment text;
