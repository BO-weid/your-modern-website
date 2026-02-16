UPDATE public.landing_pages 
SET hero_image = null,
    updated_at = now()
WHERE slug = 'prepa-scientifique';