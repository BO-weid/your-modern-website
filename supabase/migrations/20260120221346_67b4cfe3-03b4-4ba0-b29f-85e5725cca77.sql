-- Remove the old WeiD logo images from blog posts (set to null so the default image is used)
UPDATE blog_posts 
SET featured_image = NULL 
WHERE featured_image LIKE '%WeiD_logo_horizontal_Couleur.svg%';