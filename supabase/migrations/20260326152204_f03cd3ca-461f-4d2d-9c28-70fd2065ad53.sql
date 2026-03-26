ALTER TABLE public.brochure_follow_ups 
  ADD COLUMN first_call_status text DEFAULT NULL,
  ADD COLUMN second_call_status text DEFAULT NULL;