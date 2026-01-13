INSERT INTO public.professors (
  name,
  slug,
  subject,
  title,
  program,
  programs,
  status,
  sort_order
) VALUES (
  'Renaud Farquois',
  'renaud-farquois',
  'Mathématiques',
  'Professeur de Mathématiques',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'active',
  10
);