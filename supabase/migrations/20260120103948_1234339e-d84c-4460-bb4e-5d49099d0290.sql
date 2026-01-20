-- Create professors bucket for storing professor photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('professors', 'professors', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access to professors bucket
CREATE POLICY "Public can view professors photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'professors');

-- Allow authenticated users to upload professors photos (admin only in practice)
CREATE POLICY "Authenticated can upload professors photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'professors' AND auth.role() = 'authenticated');

-- Allow authenticated users to update professors photos
CREATE POLICY "Authenticated can update professors photos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'professors' AND auth.role() = 'authenticated');

-- Allow authenticated users to delete professors photos
CREATE POLICY "Authenticated can delete professors photos"
ON storage.objects FOR DELETE
USING (bucket_id = 'professors' AND auth.role() = 'authenticated');