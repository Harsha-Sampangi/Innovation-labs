-- ==========================================
-- INNOVATION LABS PLATFORM - MIGRATION 004
-- ==========================================
-- Refactor `leads` table to support lead-first workflow without requiring auth

-- 1. Add direct contact columns
ALTER TABLE public.leads ADD COLUMN full_name TEXT;
ALTER TABLE public.leads ADD COLUMN email TEXT;
ALTER TABLE public.leads ADD COLUMN phone TEXT;
ALTER TABLE public.leads ADD COLUMN college_name TEXT;

-- 2. Add conversion tracking columns
ALTER TABLE public.leads ADD COLUMN converted_to_student_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.leads ADD COLUMN converted_to_project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL;

-- 3. Backfill existing mock leads from their attached profiles
UPDATE public.leads
SET 
  full_name = COALESCE(profiles.name, 'Unknown Lead'),
  email = COALESCE(profiles.email, 'unknown@example.com'),
  college_name = profiles.college,
  converted_to_student_id = leads.student_id
FROM public.profiles
WHERE leads.student_id = profiles.id;

-- 4. Apply NOT NULL constraints for newly required fields
ALTER TABLE public.leads ALTER COLUMN full_name SET NOT NULL;
ALTER TABLE public.leads ALTER COLUMN email SET NOT NULL;

-- 5. Drop old RLS policies that depend on student_id
DROP POLICY IF EXISTS "Students manage own leads" ON public.leads;
DROP POLICY IF EXISTS "Users can create their own leads" ON public.leads;
DROP POLICY IF EXISTS "Users can view their own leads" ON public.leads;
DROP POLICY IF EXISTS "Users can update their own leads" ON public.leads;
DROP POLICY IF EXISTS "Users can delete their own leads" ON public.leads;

-- 6. Drop the old `student_id` column
ALTER TABLE public.leads DROP COLUMN student_id;
