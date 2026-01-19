-- Ajouter Clara Curtil dans student_results
INSERT INTO student_results (
  student_name,
  school_integrated,
  year,
  student_type,
  photo_url,
  status,
  featured,
  sort_order
) VALUES (
  'Clara Curtil',
  'HEC Paris',
  '2024',
  'carre',
  '/images/students/clara-curtil.png',
  'active',
  true,
  1
) RETURNING id;

-- Ajouter les notes de Clara Curtil
INSERT INTO student_result_grades (student_result_id, subject, value, is_progression, sort_order)
SELECT 
  id,
  unnest(ARRAY['Maths Appli HEC', 'Maths Appli ESSEC', 'ESH HEC', 'ESH ESCP', 'LVA', 'LVB']),
  unnest(ARRAY['17,9', '19,1', '18', '14', '14,2', '14,2']),
  false,
  unnest(ARRAY[1, 2, 3, 4, 5, 6])
FROM student_results
WHERE student_name = 'Clara Curtil';