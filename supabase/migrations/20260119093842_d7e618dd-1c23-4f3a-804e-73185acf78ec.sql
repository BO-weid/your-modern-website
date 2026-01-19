-- Publish all blog posts that are not already published
UPDATE blog_posts 
SET 
  status = 'published', 
  published_at = COALESCE(published_at, NOW()),
  updated_at = NOW()
WHERE status != 'published';