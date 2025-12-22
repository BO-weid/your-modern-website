-- Fix RLS policies for contacts table (make them permissive instead of restrictive)
DROP POLICY IF EXISTS "Public can insert contacts" ON public.contacts;

CREATE POLICY "Public can insert contacts"
ON public.contacts
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Fix RLS policies for interactions table (make them permissive instead of restrictive)
DROP POLICY IF EXISTS "Public can insert interactions" ON public.interactions;

CREATE POLICY "Public can insert interactions"
ON public.interactions
FOR INSERT
TO anon, authenticated
WITH CHECK (true);