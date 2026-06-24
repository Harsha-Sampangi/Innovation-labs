-- Migration 010: Security Hardening Pass
-- Fixes Supabase security warnings without breaking app workflows

-- ==========================================
-- 1. FUNCTION SEARCH PATH & PRIVILEGES
-- ==========================================

-- handle_new_user
ALTER FUNCTION public.handle_new_user() SET search_path = public;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- notify_on_new_message
ALTER FUNCTION public.notify_on_new_message() SET search_path = public;
REVOKE EXECUTE ON FUNCTION public.notify_on_new_message() FROM PUBLIC, anon, authenticated;

-- update_updated_at_column
ALTER FUNCTION public.update_updated_at_column() SET search_path = public;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

-- get_user_role
ALTER FUNCTION public.get_user_role(UUID) SET search_path = public;
REVOKE EXECUTE ON FUNCTION public.get_user_role(UUID) FROM PUBLIC, anon;
-- (Retained execute for authenticated as it's required for RLS policy evaluation)

-- is_assigned_to_project
ALTER FUNCTION public.is_assigned_to_project(UUID, UUID) SET search_path = public;
REVOKE EXECUTE ON FUNCTION public.is_assigned_to_project(UUID, UUID) FROM PUBLIC, anon;
-- (Retained execute for authenticated as it's required for RLS policy evaluation)


-- ==========================================
-- 2. CONTACT MESSAGES RLS HARDENING
-- ==========================================
-- Ensure anon can only insert and cannot arbitrarily set internal fields like is_read to true
DROP POLICY IF EXISTS "Anyone can insert contact messages" ON public.contact_messages;

CREATE POLICY "Anyone can insert contact messages" ON public.contact_messages
  FOR INSERT TO anon, authenticated
  WITH CHECK (is_read = false);


-- ==========================================
-- 3. STORAGE AVATARS BUCKET HARDENING
-- ==========================================
-- Restrict bucket listing to authenticated users while retaining public image access
DROP POLICY IF EXISTS "Anyone can read avatars" ON storage.objects;

CREATE POLICY "Authenticated can list/read avatars API" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'avatars');
