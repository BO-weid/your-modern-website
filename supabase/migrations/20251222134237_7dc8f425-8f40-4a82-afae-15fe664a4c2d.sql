-- Grant necessary permissions on contacts table for anon and authenticated roles
GRANT SELECT, INSERT ON public.contacts TO anon;
GRANT SELECT, INSERT ON public.contacts TO authenticated;

-- Grant necessary permissions on interactions table for anon and authenticated roles
GRANT SELECT, INSERT ON public.interactions TO anon;
GRANT SELECT, INSERT ON public.interactions TO authenticated;