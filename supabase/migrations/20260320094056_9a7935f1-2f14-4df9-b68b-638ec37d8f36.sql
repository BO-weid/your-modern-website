
-- Insert the 4 sessions (March 14 is past, others are upcoming)
INSERT INTO public.math_test_sessions (date_session, duree_minutes, is_active) VALUES
  ('2026-03-14 17:30:00+01', 90, false),
  ('2026-04-15 17:30:00+02', 90, true),
  ('2026-05-30 10:00:00+02', 90, true),
  ('2026-06-10 17:30:00+02', 90, true);

-- Insert inscriptions for March 14 session from candidates with test dates March 13-18
-- We need to get the session_id dynamically
DO $$
DECLARE
  v_session_id uuid;
BEGIN
  SELECT id INTO v_session_id FROM public.math_test_sessions WHERE date_session = '2026-03-14 17:30:00+01';
  
  INSERT INTO public.math_test_inscriptions (session_id, candidature_id, first_name, last_name, email, phone, program, test_effectue, status)
  SELECT v_session_id, c.id, co.first_name, co.last_name, co.email, co.phone, c.program, true, 'effectue'
  FROM candidatures c
  JOIN contacts co ON c.contact_id = co.id
  WHERE c.test_maths_date IS NOT NULL
    AND c.test_maths_date::date BETWEEN '2026-03-13' AND '2026-03-18';
END $$;
