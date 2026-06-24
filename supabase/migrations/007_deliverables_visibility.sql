-- Migration to add visibility to deliverables

ALTER TABLE public.deliverables 
ADD COLUMN visibility TEXT NOT NULL DEFAULT 'student' CHECK (visibility IN ('student', 'internal'));
