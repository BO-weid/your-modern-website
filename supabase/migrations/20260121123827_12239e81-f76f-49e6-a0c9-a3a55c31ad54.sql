-- Fix overly permissive RLS policy on jpo_dates table
-- Drop the dangerous policy that allows any authenticated user to manage all JPO dates
DROP POLICY IF EXISTS "Authenticated users can manage JPO dates" ON jpo_dates;

-- Create proper admin-only management policy
CREATE POLICY "Admins can manage JPO dates" 
ON jpo_dates 
FOR ALL 
TO authenticated 
USING (is_admin())
WITH CHECK (is_admin());