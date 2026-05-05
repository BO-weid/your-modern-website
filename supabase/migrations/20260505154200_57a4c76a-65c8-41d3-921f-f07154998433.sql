-- Backfill niveau_etudes from quelle_classe for brochure leads (and any other where quelle_classe filled)
UPDATE public.crm_talents
SET niveau_etudes = CASE lower(trim(quelle_classe))
  WHEN 'seconde' THEN 'Seconde'
  WHEN 'premiere' THEN 'Première'
  WHEN 'première' THEN 'Première'
  WHEN 'terminale' THEN 'Terminale'
  WHEN 'post-bac' THEN 'Post-Bac'
  WHEN 'postbac' THEN 'Post-Bac'
  WHEN 'post bac' THEN 'Post-Bac'
  WHEN 'autre' THEN 'Autre'
  ELSE quelle_classe
END
WHERE niveau_etudes IS NULL AND quelle_classe IS NOT NULL AND trim(quelle_classe) <> '';