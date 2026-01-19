-- Supprimer les notes associées aux étudiants
DELETE FROM student_result_grades WHERE student_result_id IN (
  'c1007331-6d2b-461c-8ffb-58323b4cee57',
  '172f0a44-e6a3-4068-a0bc-4502c31273d4'
);

-- Supprimer les deux étudiants
DELETE FROM student_results WHERE id IN (
  'c1007331-6d2b-461c-8ffb-58323b4cee57',
  '172f0a44-e6a3-4068-a0bc-4502c31273d4'
);