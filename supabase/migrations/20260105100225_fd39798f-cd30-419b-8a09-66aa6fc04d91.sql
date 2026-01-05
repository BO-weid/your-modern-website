-- Ajouter colonne profil sur contacts (etudiant, parent, null)
ALTER TABLE public.contacts 
ADD COLUMN IF NOT EXISTS profil text;

-- Ajouter colonne linked_contact_id sur parents pour lier un parent à un contact existant
ALTER TABLE public.parents 
ADD COLUMN IF NOT EXISTS linked_contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL;

-- Index pour améliorer les recherches
CREATE INDEX IF NOT EXISTS idx_parents_linked_contact_id ON public.parents(linked_contact_id);
CREATE INDEX IF NOT EXISTS idx_contacts_profil ON public.contacts(profil);