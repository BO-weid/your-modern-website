-- Add storage policy for candidatures-documents bucket to allow anonymous uploads
-- First check if the bucket exists, if not create it
INSERT INTO storage.buckets (id, name, public)
VALUES ('candidatures-documents', 'candidatures-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow anonymous uploads to candidatures-documents" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated read from candidatures-documents" ON storage.objects;

-- Allow anyone to upload files to the candidatures-documents bucket
CREATE POLICY "Allow anonymous uploads to candidatures-documents"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'candidatures-documents');

-- Allow authenticated users to read files from candidatures-documents
CREATE POLICY "Allow authenticated read from candidatures-documents"
ON storage.objects
FOR SELECT
USING (bucket_id = 'candidatures-documents' AND auth.role() = 'authenticated');