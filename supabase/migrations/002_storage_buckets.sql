-- Innovation Labs Storage Buckets
-- Migration 002: Storage Configuration
-- ================================

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES
  ('deliverables', 'deliverables', false, 104857600, ARRAY[
    'application/pdf',
    'application/zip',
    'application/x-zip-compressed',
    'application/x-rar-compressed',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'video/mp4',
    'video/webm',
    'text/plain',
    'application/octet-stream'
  ]),
  ('attachments', 'attachments', false, 10485760, ARRAY[
    'image/png',
    'image/jpeg',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/zip',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]),
  ('avatars', 'avatars', true, 5242880, ARRAY[
    'image/png',
    'image/jpeg',
    'image/gif',
    'image/webp'
  ]);

-- Storage policies for deliverables bucket
CREATE POLICY "Students can read own deliverables"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'deliverables'
    AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.student_id = auth.uid()
      AND (storage.foldername(name))[1] = p.id::text
    )
  );

CREATE POLICY "Admin can manage all deliverables"
  ON storage.objects FOR ALL
  USING (
    bucket_id = 'deliverables'
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Team members can upload deliverables"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'deliverables'
    AND EXISTS (
      SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('team_member', 'freelancer')
    )
  );

-- Storage policies for attachments bucket
CREATE POLICY "Authenticated users can read attachments"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'attachments'
    AND auth.uid() IS NOT NULL
  );

CREATE POLICY "Authenticated users can upload attachments"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'attachments'
    AND auth.uid() IS NOT NULL
  );

-- Storage policies for avatars bucket
CREATE POLICY "Anyone can read avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid() IS NOT NULL
  );

CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars'
    AND auth.uid() IS NOT NULL
  );
