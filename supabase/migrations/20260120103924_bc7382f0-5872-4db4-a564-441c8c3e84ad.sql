-- Update Daniel Saadoun's bio and photo
UPDATE public.professors 
SET 
  bio = '<strong class="text-primary">À l''origine de la création de la classe préparatoire MPSI au lycée Saint-Louis</strong>, Daniel Saadoun est agrégé de philosophie, Professeur de philosophie et de culture générale - Chaire Supérieure. Il a enseigné en classe préparatoire au Lycée Saint Louis à Paris de 1995 à 2018. Il a été correcteur de l''épreuve de culture générale du Concours d''entrée à l''ENA de 2000 à 2007, membre du jury de concours d''entrée aux écoles de commerce HEC School of Management – ESCP Business School 1985 à 2021. Maître de conférences à Sciences Po Paris en philosophie publique, en sciences politiques, en humanités, il fut Président de jury de Grand Oral de 1993 à 2002. Il est co-auteur de L''Amitié, de La Paix chez Hachette Livre Université, ainsi que du Mal chez DUNOD.',
  photo_url = 'https://wvzpjqdhsriwyhzizind.supabase.co/storage/v1/object/public/professors/daniel-saadoun.jpg',
  updated_at = now()
WHERE id = '83b5089d-5cf0-4344-958c-fe1ba7127afe';