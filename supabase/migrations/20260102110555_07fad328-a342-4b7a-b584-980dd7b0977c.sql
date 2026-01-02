-- Insert grades for Hadrien Hajeri (carré - notes brutes)
INSERT INTO public.student_result_grades (student_result_id, subject, value, is_progression, sort_order)
VALUES 
  ('5e3a268b-0c33-4fb9-98d3-25abdab1e46e', 'Maths Appro EDHEC', '20', false, 1),
  ('5e3a268b-0c33-4fb9-98d3-25abdab1e46e', 'Maths Appro EM Lyon', '19', false, 2),
  ('5e3a268b-0c33-4fb9-98d3-25abdab1e46e', 'Maths Appro ESSEC', '18,67', false, 3),
  ('5e3a268b-0c33-4fb9-98d3-25abdab1e46e', 'Maths Appro HEC', '17,33', false, 4),
  ('5e3a268b-0c33-4fb9-98d3-25abdab1e46e', 'LVB', '17,2', false, 5),
  ('5e3a268b-0c33-4fb9-98d3-25abdab1e46e', 'LVA', '16,6', false, 6),
  ('5e3a268b-0c33-4fb9-98d3-25abdab1e46e', 'Synthèse de texte', '16', false, 7),
  ('5e3a268b-0c33-4fb9-98d3-25abdab1e46e', 'ESH HEC', '16', false, 8),
  ('5e3a268b-0c33-4fb9-98d3-25abdab1e46e', 'ESH ESCP', '15', false, 9);

-- Insert grades for Quentin Brisemur (carré - notes brutes)
INSERT INTO public.student_result_grades (student_result_id, subject, value, is_progression, sort_order)
VALUES 
  ('43acc014-5d67-47c5-b4a0-e75110ad2225', 'Maths Appro HEC', '20', false, 1),
  ('43acc014-5d67-47c5-b4a0-e75110ad2225', 'Maths Appro ESSEC', '20', false, 2),
  ('43acc014-5d67-47c5-b4a0-e75110ad2225', 'Maths Appro EM Lyon', '19,9', false, 3),
  ('43acc014-5d67-47c5-b4a0-e75110ad2225', 'Maths Appro EDHEC', '19,8', false, 4),
  ('43acc014-5d67-47c5-b4a0-e75110ad2225', 'HGG ESSEC', '17', false, 5),
  ('43acc014-5d67-47c5-b4a0-e75110ad2225', 'LVA', '17', false, 6),
  ('43acc014-5d67-47c5-b4a0-e75110ad2225', 'HGG ESCP', '14', false, 7),
  ('43acc014-5d67-47c5-b4a0-e75110ad2225', 'LVB', '12,2', false, 8);

-- Insert progressions for Benjamin Mephon (khûbe)
INSERT INTO public.student_result_grades (student_result_id, subject, value, is_progression, sort_order)
VALUES 
  ('b6737ae9-415d-404f-b8c8-839ac354b30c', 'LVA', '+7,3', true, 1),
  ('b6737ae9-415d-404f-b8c8-839ac354b30c', 'Dissertation L&P', '+7', true, 2),
  ('b6737ae9-415d-404f-b8c8-839ac354b30c', 'Maths Appli ESSEC', '+5,3', true, 3),
  ('b6737ae9-415d-404f-b8c8-839ac354b30c', 'Maths Appli EDHEC', '+3,9', true, 4);

-- Insert progressions for Louis Rameix (khûbe)
INSERT INTO public.student_result_grades (student_result_id, subject, value, is_progression, sort_order)
VALUES 
  ('3dc9212b-4330-4361-b11c-a35876b1c274', 'Maths Appli EM Lyon', '+11,1', true, 1),
  ('3dc9212b-4330-4361-b11c-a35876b1c274', 'HGG ESSEC', '+11', true, 2),
  ('3dc9212b-4330-4361-b11c-a35876b1c274', 'Maths Appli HEC', '+9,11', true, 3),
  ('3dc9212b-4330-4361-b11c-a35876b1c274', 'Synthèse', '+7', true, 4),
  ('3dc9212b-4330-4361-b11c-a35876b1c274', 'Maths Appli ESSEC', '+6,72', true, 5),
  ('3dc9212b-4330-4361-b11c-a35876b1c274', 'LVB', '+5,3', true, 6),
  ('3dc9212b-4330-4361-b11c-a35876b1c274', 'Maths Appli EDHEC', '+5', true, 7);

-- Insert progressions for Jeanne Février (khûbe)
INSERT INTO public.student_result_grades (student_result_id, subject, value, is_progression, sort_order)
VALUES 
  ('984567e1-51b1-4b03-be94-2aeed96bf00a', 'LVA', '+6,4', true, 1),
  ('984567e1-51b1-4b03-be94-2aeed96bf00a', 'ESH ESCP', '+4', true, 2),
  ('984567e1-51b1-4b03-be94-2aeed96bf00a', 'Maths Appli ESSEC', '+3,6', true, 3),
  ('984567e1-51b1-4b03-be94-2aeed96bf00a', 'ESH HEC', '+3', true, 4);

-- Insert progressions for Fouad Nadra Ya (khûbe - existing data)
INSERT INTO public.student_result_grades (student_result_id, subject, value, is_progression, sort_order)
VALUES 
  ('090e4d58-5582-4222-ad7c-f0d3ca371128', 'ESH HEC', '+8', true, 1),
  ('090e4d58-5582-4222-ad7c-f0d3ca371128', 'Culture Générale', '+7', true, 2),
  ('090e4d58-5582-4222-ad7c-f0d3ca371128', 'Maths HEC', '+5,7', true, 3),
  ('090e4d58-5582-4222-ad7c-f0d3ca371128', 'LV2', '+5,2', true, 4),
  ('090e4d58-5582-4222-ad7c-f0d3ca371128', 'LV1', '+3,5', true, 5);

-- Insert progressions for Céline Chen (khûbe - existing data)
INSERT INTO public.student_result_grades (student_result_id, subject, value, is_progression, sort_order)
VALUES 
  ('172f0a44-e6a3-4068-a0bc-4502c31273d4', 'Maths Appli ESSEC', '+6', true, 1),
  ('172f0a44-e6a3-4068-a0bc-4502c31273d4', 'Culture Générale', '+3', true, 2);