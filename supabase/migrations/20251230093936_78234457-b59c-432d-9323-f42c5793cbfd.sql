-- Migration: Normalize legacy contact status values to the 5 allowed values

-- Map legacy French statuses to the 5 DB-compliant values
UPDATE public.contacts SET status = 'new' WHERE status IN ('nouveau');
UPDATE public.contacts SET status = 'contacted' WHERE status IN ('a_contacter', 'contacte');
UPDATE public.contacts SET status = 'qualified' WHERE status IN ('tiede', 'chaud', 'candidature', 'candidature_partielle', 'prevoir_cours', 'assister_cours', 'reunion_info', 'liste_attente');
UPDATE public.contacts SET status = 'converted' WHERE status IN ('inscription', 'inscrit');
UPDATE public.contacts SET status = 'lost' WHERE status IN ('froid', 'refus', 'poubelle');

-- Catch-all: any remaining unknown statuses become 'new'
UPDATE public.contacts SET status = 'new' WHERE status NOT IN ('new', 'contacted', 'qualified', 'converted', 'lost');