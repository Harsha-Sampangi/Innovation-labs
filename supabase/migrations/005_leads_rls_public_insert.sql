-- ==========================================
-- INNOVATION LABS PLATFORM - MIGRATION 005
-- ==========================================
-- Update RLS policies for the leads table to support public insertion

-- 1. Drop the old policy that referenced the dropped `student_id` column
DROP POLICY IF EXISTS "Students can view own leads" ON public.leads;

-- 2. Recreate the policy using the new `converted_to_student_id` column
CREATE POLICY "Students can view own leads" ON public.leads
  FOR SELECT USING (converted_to_student_id = auth.uid());

-- 3. Allow public (anonymous) users to insert new leads
-- They can only insert leads that are NOT YET converted
CREATE POLICY "Public can insert unconverted leads" ON public.leads
  FOR INSERT WITH CHECK (
    converted_to_student_id IS NULL AND 
    converted_to_project_id IS NULL
  );
