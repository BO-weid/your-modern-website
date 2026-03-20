-- Insert test contacts for Raphaël Fuzeaux and Eloi Pelicier
INSERT INTO public.contacts (first_name, last_name, email, status, source)
VALUES 
  ('Raphaël', 'Fuzeaux', 'contact@weid.one', 'qualified', 'test-maths'),
  ('Eloi', 'Pelicier', 'contact@weid.one', 'qualified', 'test-maths');

-- Create candidatures for math test participation (MPSI program)
INSERT INTO public.candidatures (contact_id, program, status, notes_admin)
SELECT c.id, 'WeiD Prépa MPSI/MP2I', 'en_cours', 'Profil test — a passé le test de maths uniquement'
FROM public.contacts c
WHERE c.first_name = 'Raphaël' AND c.last_name = 'Fuzeaux' AND c.email = 'contact@weid.one';

INSERT INTO public.candidatures (contact_id, program, status, notes_admin)
SELECT c.id, 'WeiD Prépa MPSI/MP2I', 'en_cours', 'Profil test — a passé le test de maths uniquement'
FROM public.contacts c
WHERE c.first_name = 'Eloi' AND c.last_name = 'Pelicier' AND c.email = 'contact@weid.one';