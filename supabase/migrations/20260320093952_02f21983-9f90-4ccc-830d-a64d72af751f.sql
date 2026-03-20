
-- Table des sessions de test de maths
CREATE TABLE public.math_test_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date_session timestamp with time zone NOT NULL,
  duree_minutes integer NOT NULL DEFAULT 90,
  lieu text DEFAULT 'Campus WeiD - 67 avenue Raymond Poincaré, 75016 Paris',
  is_active boolean NOT NULL DEFAULT true,
  max_participants integer,
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Table des inscriptions aux sessions
CREATE TABLE public.math_test_inscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.math_test_sessions(id) ON DELETE CASCADE,
  candidature_id uuid REFERENCES public.candidatures(id) ON DELETE SET NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  phone text,
  program text NOT NULL,
  status text NOT NULL DEFAULT 'inscrit',
  test_effectue boolean NOT NULL DEFAULT false,
  score_total numeric,
  score_max numeric,
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.math_test_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.math_test_inscriptions ENABLE ROW LEVEL SECURITY;

-- Sessions: admin full access, public can view active
CREATE POLICY "Admins can manage math_test_sessions"
  ON public.math_test_sessions FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Public can view active math_test_sessions"
  ON public.math_test_sessions FOR SELECT
  TO public
  USING (is_active = true);

-- Inscriptions: admin full access, public can insert
CREATE POLICY "Admins can manage math_test_inscriptions"
  ON public.math_test_inscriptions FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Public can insert math_test_inscriptions"
  ON public.math_test_inscriptions FOR INSERT
  TO public
  WITH CHECK (true);
