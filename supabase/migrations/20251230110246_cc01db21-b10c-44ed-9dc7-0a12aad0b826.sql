
-- Delete duplicate candidatures, keeping only the one with the most advanced status
-- First identify and delete duplicates (those with rn > 1)
DELETE FROM candidatures
WHERE id IN (
  SELECT candidature_id FROM (
    SELECT 
      cand.id as candidature_id,
      ROW_NUMBER() OVER (
        PARTITION BY cand.contact_id, cand.program 
        ORDER BY 
          CASE cand.status
            WHEN 'inscription_finalisee' THEN 1
            WHEN 'inscrit' THEN 2
            WHEN 'acompte_verse' THEN 3
            WHEN 'proposition_acceptee' THEN 4
            WHEN 'proposition_acceptation' THEN 5
            WHEN 'admissible' THEN 6
            WHEN 'entretien_passe' THEN 7
            WHEN 'entretien_fixe' THEN 8
            WHEN 'entretien_planifie' THEN 9
            WHEN 'test_maths_fixe' THEN 10
            WHEN 'contacte' THEN 11
            WHEN 'complete' THEN 12
            WHEN 'en_review' THEN 13
            WHEN 'en_cours' THEN 14
            WHEN 'refuse' THEN 15
            WHEN 'abandonne' THEN 16
            ELSE 17
          END,
          cand.created_at DESC
      ) as rn
    FROM candidatures cand
  ) ranked
  WHERE rn > 1
);

-- Add a unique constraint to prevent future duplicates (contact_id + program)
ALTER TABLE candidatures
ADD CONSTRAINT unique_contact_program UNIQUE (contact_id, program);
